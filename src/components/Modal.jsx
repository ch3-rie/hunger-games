import { useEffect, useRef } from 'react';

export default function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
  }, []);
  return (
    <dialog ref={ref} className={`modal${wide ? ' modal-wide' : ''}`} aria-label={title} onClose={onClose}
      onMouseDown={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="modal-body">
        <header className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="btn quiet" onClick={() => ref.current.close()}>Close</button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
