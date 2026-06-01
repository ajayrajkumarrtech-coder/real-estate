const db = require('../config/db');

exports.createInquiry = async (req, res, next) => {
  const { propertyId, message } = req.body;
  try {
    const existingProperty = await db.query('SELECT id, user_id FROM properties WHERE id = $1', [propertyId]);
    if (existingProperty.rowCount === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    if (existingProperty.rows[0].user_id === req.user.id) {
      return res.status(400).json({ error: 'Cannot inquire on your own property' });
    }

    const duplicate = await db.query('SELECT id FROM inquiries WHERE property_id = $1 AND user_id = $2', [propertyId, req.user.id]);
    if (duplicate.rowCount > 0) {
      return res.status(409).json({ error: 'You have already sent an inquiry for this property.' });
    }

    const result = await db.query(
      'INSERT INTO inquiries (property_id, user_id, message) VALUES ($1, $2, $3) RETURNING *',
      [propertyId, req.user.id, message.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'You have already sent an inquiry for this property.' });
    }
    next(error);
  }
};

exports.listUserInquiries = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT i.id, i.message, i.created_at, p.id AS property_id, p.title, p.city, p.price, p.type
       FROM inquiries i
       JOIN properties p ON i.property_id = p.id
       WHERE i.user_id = $1
       ORDER BY i.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

exports.listReceivedInquiries = async (req, res, next) => {
  try {
    const values = [req.user.id];
    const propertyFilter = req.query.propertyId ? 'AND p.id = $2' : '';
    if (req.query.propertyId) {
      values.push(req.query.propertyId);
    }

    const result = await db.query(
      `SELECT
        i.id,
        i.message,
        i.created_at,
        p.id AS property_id,
        p.title,
        p.city,
        p.price,
        p.type,
        u.id AS sender_id,
        u.name AS sender_name,
        u.email AS sender_email
       FROM inquiries i
       JOIN properties p ON i.property_id = p.id
       JOIN users u ON i.user_id = u.id
       WHERE p.user_id = $1 ${propertyFilter}
       ORDER BY i.created_at DESC`,
      values
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};
