import React from 'react';
import { Container } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer className="bg-dark text-white py-3 mt-auto">
      <Container>
        <div className="row">
          <div className="col-md-6">
            <p className="mb-0">
              &copy; {new Date().getFullYear()} Employee Task Management System. All rights reserved.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <p className="mb-0">
              <a href="/about" className="text-white text-decoration-none me-3">About</a>
              <a href="/contact" className="text-white text-decoration-none me-3">Contact</a>
              <a href="/privacy" className="text-white text-decoration-none">Privacy Policy</a>
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
