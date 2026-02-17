import React from 'react';
import { Alert as BSAlert } from 'react-bootstrap';

const Alert = ({ variant, message, onClose }) => {
  if (!message) return null;

  return (
    <BSAlert variant={variant} dismissible onClose={onClose} className="mb-3">
      {message}
    </BSAlert>
  );
};

export default Alert;
