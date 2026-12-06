import React from 'react';
import { useToasts } from '../store/toast';

export default function Toasts() {
  const items = useToasts((state) => state.items);
  const remove = useToasts((state) => state.remove);

  if (!items.length) {
    return null;
  }

  return (
    <div className="toasts">
      {items.map((item) => (
        <div key={item.id} className={'toast ' + item.type} onClick={() => remove(item.id)}>
          {item.message}
        </div>
      ))}
    </div>
  );
}