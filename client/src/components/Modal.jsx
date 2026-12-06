import React from 'react';

export default function Modal({ title, children, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="dialog" onClick={(event) => event.stopPropagation()}>
        <div className="spread">
          <h2>{title}</h2>
          <button className="small" onClick={onClose}>Закрыть</button>
        </div>
        {children}
      </div>
    </div>
  );
}