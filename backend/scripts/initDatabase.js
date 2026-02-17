const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const initDatabase = async () => {
  let connection;
  
  try {
    // Connect to MySQL server (without database)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306
    });

    console.log('Connected to MySQL server');

    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'task_management_db'}`);
    console.log(`✅ Database '${process.env.DB_NAME || 'task_management_db'}' created/verified`);

    // Use the database
    await connection.query(`USE ${process.env.DB_NAME || 'task_management_db'}`);

    // Import and run database initialization
    const { initializeDatabase } = require('../config/database');
    await initializeDatabase();

    // Create default admin user
    const adminEmail = 'admin@example.com';
    const [existingAdmin] = await connection.query('SELECT id FROM users WHERE email = ?', [adminEmail]);

    if (existingAdmin.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      await connection.query(
        'INSERT INTO users (name, email, password, phone, department, role) VALUES (?, ?, ?, ?, ?, ?)',
        ['Admin User', adminEmail, hashedPassword, '1234567890', 'Administration', 'admin']
      );
      console.log('✅ Default admin user created');
      console.log('   Email: admin@example.com');
      console.log('   Password: admin123');
    }

    // Create default departments
    const departments = [
      ['Development', 'Software Development Team'],
      ['Operations', 'Operations Team'],
      ['Administration', 'Admin Team'],
      ['HR', 'Human Resources'],
      ['Sales', 'Sales Team']
    ];

    for (const [name, description] of departments) {
      await connection.query(
        'INSERT IGNORE INTO departments (name, description) VALUES (?, ?)',
        [name, description]
      );
    }
    console.log('✅ Default departments created');

    console.log('\n🎉 Database initialization completed successfully!');
    console.log('\nYou can now start the server with: npm start');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

initDatabase();
