const db = require('../config/db');

const getUploadUrls = (req) => {
  if (!req.files || !req.files.length) return [];
  const host = `${req.protocol}://${req.get('host')}`;
  return req.files.map((file) => `${host}/uploads/${file.filename}`);
};

const parseImagesPayload = (payload) => {
  if (!payload) return [];
  try {
    const parsed = JSON.parse(payload);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    error.status = 400;
    error.message = 'Images must be a valid JSON array';
    throw error;
  }
};

const SORT_OPTIONS = {
  newest: {
    orderBy: 'created_at DESC, id DESC',
    addCursorClause: (cursor, clauses, values) => {
      values.push(cursor.created_at, cursor.id);
      clauses.push(`(created_at, id) < ($${values.length - 1}::timestamptz, $${values.length}::integer)`);
    },
  },
  price_asc: {
    orderBy: 'price ASC, id ASC',
    addCursorClause: (cursor, clauses, values) => {
      values.push(cursor.price, cursor.id);
      clauses.push(`(price, id) > ($${values.length - 1}::numeric, $${values.length}::integer)`);
    },
  },
  price_desc: {
    orderBy: 'price DESC, id DESC',
    addCursorClause: (cursor, clauses, values) => {
      values.push(cursor.price, cursor.id);
      clauses.push(`(price, id) < ($${values.length - 1}::numeric, $${values.length}::integer)`);
    },
  },
};

const encodeCursor = (row, sortKey) => {
  const payload = { sort: sortKey, id: row.id };
  if (sortKey === 'newest') {
    payload.created_at = row.created_at;
  } else {
    payload.price = row.price;
  }
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
};

const decodeCursor = (cursor, sortKey) => {
  try {
    const payload = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!payload.id || payload.sort !== sortKey) {
      throw new Error('Cursor does not match the current sort');
    }
    return payload;
  } catch (error) {
    error.status = 400;
    error.message = 'Invalid pagination cursor';
    throw error;
  }
};

const buildFilters = (params, values) => {
  const clauses = [];
  if (params.search) {
    clauses.push(`(title || ' ' || description || ' ' || city) ILIKE $${values.length + 1}`);
    values.push(`%${params.search.trim()}%`);
  }
  if (params.city) {
    clauses.push(`city ILIKE $${values.length + 1}`);
    values.push(`%${params.city.trim()}%`);
  }
  if (params.type) {
    clauses.push(`type = $${values.length + 1}`);
    values.push(params.type);
  }
  if (params.minPrice !== undefined && params.minPrice !== '') {
    clauses.push(`price >= $${values.length + 1}`);
    values.push(params.minPrice);
  }
  if (params.maxPrice !== undefined && params.maxPrice !== '') {
    clauses.push(`price <= $${values.length + 1}`);
    values.push(params.maxPrice);
  }
  if (params.bedrooms !== undefined && params.bedrooms !== '') {
    clauses.push(`bedrooms = $${values.length + 1}`);
    values.push(params.bedrooms);
  }
  return clauses;
};

exports.listProperties = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 100);
    const sortKey = SORT_OPTIONS[req.query.sort] ? req.query.sort : 'newest';
    const sort = SORT_OPTIONS[sortKey];
    const values = [];
    const clauses = buildFilters(req.query, values);

    if (req.query.cursor) {
      const cursor = decodeCursor(req.query.cursor, sortKey);
      sort.addCursorClause(cursor, clauses, values);
    }

    const whereClause = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    if (req.query.page && !req.query.cursor) {
      const page = parseInt(req.query.page, 10) || 1;
      const offset = (page - 1) * limit;
      const pagedValues = [...values, limit, offset];
      const query = `SELECT * FROM properties ${whereClause} ORDER BY ${sort.orderBy} LIMIT $${pagedValues.length - 1} OFFSET $${pagedValues.length}`;
      const properties = await db.query(query, pagedValues);
      const countQuery = `SELECT COUNT(*) AS total FROM properties ${whereClause}`;
      const countResult = await db.query(countQuery, values);
      const total = parseInt(countResult.rows[0].total, 10);

      return res.json({
        data: properties.rows,
        meta: { pagination: 'offset', page, limit, total, pages: Math.ceil(total / limit), sort: sortKey },
      });
    }

    const queryLimit = limit + 1;
    const queryValues = [...values, queryLimit];
    const query = `SELECT * FROM properties ${whereClause} ORDER BY ${sort.orderBy} LIMIT $${queryValues.length}`;
    const properties = await db.query(query, queryValues);
    const hasMore = properties.rows.length > limit;
    const data = hasMore ? properties.rows.slice(0, limit) : properties.rows;
    const nextCursor = hasMore ? encodeCursor(data[data.length - 1], sortKey) : null;

    res.json({
      data,
      meta: { pagination: 'cursor', limit, sort: sortKey, nextCursor, hasMore },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProperty = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM properties WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

exports.getSimilarProperties = async (req, res, next) => {
  try {
    const propertyResult = await db.query('SELECT city, type, bedrooms, price FROM properties WHERE id = $1', [req.params.id]);
    if (propertyResult.rowCount === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    const property = propertyResult.rows[0];
    const similar = await db.query(
      `SELECT *,
        (
          CASE WHEN city = $2 THEN 3 ELSE 0 END +
          CASE WHEN type = $3 THEN 2 ELSE 0 END +
          CASE WHEN bedrooms = $4 THEN 1 ELSE 0 END
        ) AS similarity_score
       FROM properties
       WHERE id != $1 AND (city = $2 OR type = $3 OR bedrooms = $4)
       ORDER BY similarity_score DESC, ABS(price - $5::numeric), created_at DESC
       LIMIT 6`,
      [req.params.id, property.city, property.type, property.bedrooms, property.price]
    );
    res.json(similar.rows);
  } catch (error) {
    next(error);
  }
};

exports.createProperty = async (req, res, next) => {
  const { title, description, city, price, type, bedrooms } = req.body;
  try {
    const images = req.files && req.files.length ? getUploadUrls(req) : parseImagesPayload(req.body.images);
    const result = await db.query(
      'INSERT INTO properties (user_id, title, description, city, price, type, bedrooms, images) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [req.user.id, title, description, city, price, type, bedrooms, JSON.stringify(images)]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

exports.updateProperty = async (req, res, next) => {
  const fields = [];
  const values = [];
  const allowed = ['title', 'description', 'city', 'price', 'type', 'bedrooms', 'images'];

  try {
    const imagePayload = req.files && req.files.length ? getUploadUrls(req) : req.body.images ? parseImagesPayload(req.body.images) : undefined;

    allowed.forEach((field) => {
      if (field === 'images' && imagePayload !== undefined) {
        values.push(JSON.stringify(imagePayload));
        fields.push(`${field} = $${values.length}`);
        return;
      }
      if (req.body[field] !== undefined && field !== 'images') {
        values.push(req.body[field]);
        fields.push(`${field} = $${values.length}`);
      }
    });

    if (!fields.length) {
      return res.status(400).json({ error: 'No valid updates provided' });
    }

    const select = await db.query('SELECT id, user_id FROM properties WHERE id = $1', [req.params.id]);
    if (select.rowCount === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    if (select.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    values.push(req.params.id);
    const query = `UPDATE properties SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING *`;
    const result = await db.query(query, values);
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

exports.deleteProperty = async (req, res, next) => {
  try {
    const select = await db.query('SELECT user_id FROM properties WHERE id = $1', [req.params.id]);
    if (select.rowCount === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    if (select.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await db.query('DELETE FROM properties WHERE id = $1', [req.params.id]);
    res.json({ message: 'Property deleted' });
  } catch (error) {
    next(error);
  }
};
