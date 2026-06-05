class ArkansasBillTracker extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.apiUrl = this.getAttribute('api-url') || 'http://localhost:3000';
    this.updateInterval = parseInt(this.getAttribute('update-interval')) || 86400000;
  }

  connectedCallback() {
    this.render();
    this.loadBill();
    setInterval(() => this.loadBill(), this.updateInterval);
  }

  render() {
    const style = document.createElement('style');
    style.textContent = `
      :host {
        --primary-color: #8b4513;
        --accent-color: #d2691e;
      }
      
      .bill-tracker {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        background: white;
        border: 2px solid #daa520;
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 2px 8px rgba(139, 69, 19, 0.1);
      }
      
      .bill-header {
        display: flex;
        align-items: center;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 2px solid var(--accent-color);
      }
      
      .bill-icon {
        font-size: 32px;
        margin-right: 12px;
      }
      
      .bill-header h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 700;
        color: var(--primary-color);
      }
      
      .bill-number {
        color: var(--accent-color);
        font-weight: 600;
      }
      
      .bill-field {
        margin-bottom: 12px;
      }
      
      .bill-label {
        font-size: 12px;
        font-weight: 600;
        color: #6b7280;
        text-transform: uppercase;
        margin-bottom: 4px;
      }
      
      .bill-value {
        font-size: 14px;
        color: var(--primary-color);
        line-height: 1.5;
      }
      
      .bill-summary {
        background: #faf6f0;
        padding: 12px;
        border-left: 4px solid var(--accent-color);
        border-radius: 4px;
        font-size: 13px;
        line-height: 1.6;
        color: #374151;
      }
      
      .status-badge {
        display: inline-block;
        background: #d2691e;
        color: white;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
      }
      
      .bill-link {
        display: inline-block;
        margin-top: 12px;
        padding: 10px 16px;
        background: var(--primary-color);
        color: white;
        text-decoration: none;
        border-radius: 4px;
        font-size: 14px;
        font-weight: 600;
      }
      
      .bill-link:hover {
        background: #6b340f;
      }
      
      .loading {
        text-align: center;
        padding: 20px;
        color: #6b7280;
      }
    `;

    const container = document.createElement('div');
    container.className = 'bill-tracker';
    container.innerHTML = `<div class="loading">Loading Arkansas Tax Bill...</div>`;

    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(container);
  }

  async loadBill() {
    try {
      const response = await fetch(`${this.apiUrl}/api/bills/arkansas`);
      const bill = await response.json();
      this.displayBill(bill);
    } catch (error) {
      console.error('Bill tracker error:', error);
    }
  }

  displayBill(bill) {
    const container = this.shadowRoot.querySelector('.bill-tracker');
    container.innerHTML = `
      <div class="bill-header">
        <div class="bill-icon">🏛️</div>
        <div>
          <h2>Arkansas Tax Bill</h2>
          <div style="font-size: 14px; color: #6b7280;">State Legislature</div>
        </div>
      </div>
      
      <div style="margin-bottom: 16px;">
        <div class="bill-field">
          <div class="bill-label">Bill Number</div>
          <div class="bill-value"><span class="bill-number">${this.escapeHtml(bill.number)}</span></div>
        </div>
        
        <div class="bill-field">
          <div class="bill-label">Title</div>
          <div class="bill-value">${this.escapeHtml(bill.title)}</div>
        </div>
        
        <div class="bill-field">
          <div class="bill-label">Status</div>
          <div class="bill-value"><span class="status-badge">${this.escapeHtml(bill.status)}</span></div>
        </div>
        
        <div class="bill-field">
          <div class="bill-label">Introduced</div>
          <div class="bill-value">${new Date(bill.introducedDate).toLocaleDateString()}</div>
        </div>
        
        <div class="bill-field">
          <div class="bill-label">Latest Action</div>
          <div class="bill-value">${this.escapeHtml(bill.latestAction)}</div>
        </div>
        
        <div class="bill-field">
          <div class="bill-label">Summary</div>
          <div class="bill-summary">${this.escapeHtml(bill.summary)}</div>
        </div>
        
        <a href="${this.escapeHtml(bill.url)}" target="_blank" rel="noopener" class="bill-link">
          View on Arkansas Legislature →
        </a>
      </div>
    `;
  }

  escapeHtml(text) {
    const map = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'};
    return String(text).replace(/[&<>"']/g, m => map[m]);
  }
}

customElements.define('arkansas-bill-tracker', ArkansasBillTracker);
