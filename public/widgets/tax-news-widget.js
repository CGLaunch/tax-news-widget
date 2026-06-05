class TaxNewsWidget extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.apiUrl = this.getAttribute('api-url') || 'http://localhost:3000';
    this.includeArkansas = this.getAttribute('include-arkansas') === 'true';
    this.updateInterval = parseInt(this.getAttribute('update-interval')) || 3600000;
  }

  connectedCallback() {
    this.render();
    this.loadNews();
    setInterval(() => this.loadNews(), this.updateInterval);
  }

  render() {
    const style = document.createElement('style');
    style.textContent = `
      :host {
        --primary-color: #1f2937;
        --accent-color: #0066cc;
        --critical-color: #dc2626;
      }
      
      .widget-container {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        background: #ffffff;
        border-radius: 8px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        overflow: hidden;
      }
      
      .widget-header {
        background: var(--primary-color);
        color: white;
        padding: 16px;
        border-bottom: 2px solid var(--accent-color);
      }
      
      .widget-header h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
      }
      
      .widget-content {
        padding: 16px;
        max-height: 500px;
        overflow-y: auto;
      }
      
      .news-item {
        border-left: 4px solid var(--accent-color);
        padding: 12px;
        margin-bottom: 12px;
        background: #f9fafb;
        border-radius: 4px;
        transition: all 0.2s;
      }
      
      .news-item:hover {
        background: #f3f4f6;
        transform: translateX(4px);
      }
      
      .news-item.breaking {
        border-left-color: var(--critical-color);
        background: #fee2e2;
      }
      
      .news-item.arkansas {
        border-left-color: #8b4513;
      }
      
      .news-title {
        font-weight: 600;
        font-size: 14px;
        margin: 0 0 6px 0;
        color: var(--primary-color);
      }
      
      .news-title a {
        color: var(--accent-color);
        text-decoration: none;
      }
      
      .news-title a:hover {
        text-decoration: underline;
      }
      
      .news-meta {
        font-size: 12px;
        color: #6b7280;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .breaking-badge {
        background: var(--critical-color);
        color: white;
        padding: 2px 8px;
        border-radius: 3px;
        font-size: 11px;
        font-weight: 600;
      }
      
      .arkansas-badge {
        background: #8b4513;
        color: white;
        padding: 2px 8px;
        border-radius: 3px;
        font-size: 11px;
        margin-left: 6px;
      }
      
      .loading {
        text-align: center;
        padding: 20px;
        color: #6b7280;
      }
      
      .error {
        color: var(--critical-color);
        padding: 16px;
        text-align: center;
      }
      
      .widget-footer {
        border-top: 1px solid #e5e7eb;
        padding: 12px 16px;
        background: #f9fafb;
        font-size: 12px;
        color: #6b7280;
        text-align: center;
      }
    `;

    const container = document.createElement('div');
    container.className = 'widget-container';
    container.innerHTML = `
      <div class="widget-header">
        <h2>📰 Tax News ${this.includeArkansas ? '& AR Updates' : ''}</h2>
      </div>
      <div class="widget-content">
        <div class="loading">Loading tax news...</div>
      </div>
      <div class="widget-footer">
        Updated every ${this.updateInterval / 60000} minutes | CPA Focused
      </div>
    `;

    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(container);
  }

  async loadNews() {
    try {
      const response = await fetch(
        `${this.apiUrl}/api/news/taxes?arkansas=${this.includeArkansas}`
      );
      const news = await response.json();
      this.displayNews(news);
    } catch (error) {
      this.showError('Failed to load news');
      console.error('News widget error:', error);
    }
  }

  displayNews(news) {
    const content = this.shadowRoot.querySelector('.widget-content');
    
    if (!news.length) {
      content.innerHTML = '<div class="error">No tax news at this time</div>';
      return;
    }

    content.innerHTML = news.map(article => `
      <div class="news-item ${article.isBreakingNews ? 'breaking' : ''} ${article.isArkansas ? 'arkansas' : ''}">
        <h3 class="news-title">
          <a href="${this.escapeHtml(article.url)}" target="_blank" rel="noopener">${this.escapeHtml(article.title)}</a>
        </h3>
        <div class="news-meta">
          <span>${this.formatDate(article.publishedAt)}</span>
          <div>
            ${article.isBreakingNews ? '<span class="breaking-badge">⚡ BREAKING</span>' : ''}
            ${article.isArkansas ? '<span class="arkansas-badge">AR</span>' : ''}
          </div>
        </div>
      </div>
    `).join('');
  }

  showError(message) {
    const content = this.shadowRoot.querySelector('.widget-content');
    content.innerHTML = `<div class="error">${this.escapeHtml(message)}</div>`;
  }

  formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }

  escapeHtml(text) {
    const map = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'};
    return String(text).replace(/[&<>"']/g, m => map[m]);
  }
}

customElements.define('tax-news-widget', TaxNewsWidget);
