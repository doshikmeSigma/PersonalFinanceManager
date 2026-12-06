import React from 'react';

export default function Progress({ state, progress }) {
  const width = Math.min(progress, 1) * 100;
  return (
    <div className={'bar ' + state}>
      <span style={{ width: width + '%' }} />
    </div>
  );
}