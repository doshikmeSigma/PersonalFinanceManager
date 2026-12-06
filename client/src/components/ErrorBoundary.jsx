import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error: error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="app">
          <div className="card">
            <h2>Что-то пошло не так</h2>
            <div className="muted">{this.state.error.message}</div>
            <p>
              <button className="primary" onClick={() => window.location.reload()}>Перезагрузить</button>
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}