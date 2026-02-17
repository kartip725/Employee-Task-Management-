import React from 'react';
import { Card } from 'react-bootstrap';

const DashboardCard = ({ title, value, icon, color, bgColor }) => {
  return (
    <Card className="shadow-sm border-0 h-100">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <p className="text-muted mb-1">{title}</p>
            <h3 className="mb-0">{value}</h3>
          </div>
          <div 
            className="rounded-circle d-flex align-items-center justify-content-center"
            style={{ 
              width: '60px', 
              height: '60px', 
              backgroundColor: bgColor || '#e3f2fd',
              color: color || '#1976d2'
            }}
          >
            <i className={`bi ${icon} fs-3`}></i>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default DashboardCard;
