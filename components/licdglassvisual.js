// components/licdglassvisual.js

export class LiquidGlassVisual {
  constructor(options = {}) {
    this.theme = {
      blur: options.blur || '20px',
      saturation: options.saturation || '180%',
      glassBg: options.glassBg || 'rgba(255, 255, 255, 0.08)',
      glassBorder: options.glassBorder || 'rgba(255, 255, 255, 0.22)',
      highlightColor: options.highlightColor || 'rgba(255, 255, 255, 0.35)',
      accentColor: options.accentColor || '#00f2fe',
      textColor: options.textColor || '#ffffff',
      ...options.theme
    };

    this._handlePointerMove = null;
    this._orbsContainer = null;

    if (this._isBrowser()) {
      this.initStyles();
      this.initMouseLightTracker();
    }
  }

  _isBrowser() {
    return typeof window !== 'undefined' && typeof document !== 'undefined';
  }

  // 1. Injeta o CSS do sistema Liquid Glass no <head> apenas no cliente
  initStyles() {
    if (!this._isBrowser()) return;

    let style = document.getElementById('licd-glass-styles');
    if (!style) {
      style = document.createElement('style');
      style.id = 'licd-glass-styles';
      document.head.appendChild(style);
    }

    style.textContent = `
      :root {
        --lg-blur: ${this.theme.blur};
        --lg-sat: ${this.theme.saturation};
        --lg-bg: ${this.theme.glassBg};
        --lg-border: ${this.theme.glassBorder};
        --lg-highlight: ${this.theme.highlightColor};
        --lg-accent: ${this.theme.accentColor};
        --lg-text: ${this.theme.textColor};
        --mouse-x: 50%;
        --mouse-y: 50%;
      }

      .licd-ambient-layer {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        overflow: hidden;
      }

      .licd-ambient-orb {
        position: fixed;
        border-radius: 50%;
        filter: blur(80px);
        opacity: 0.55;
        animation: licdFloat 14s infinite alternate ease-in-out;
        pointer-events: none;
      }

      .licd-orb-1 {
        width: 420px;
        height: 420px;
        background: linear-gradient(135deg, #00f2fe, #4facfe);
        top: -100px;
        left: -80px;
      }

      .licd-orb-2 {
        width: 500px;
        height: 500px;
        background: linear-gradient(135deg, #7f00ff, #e100ff);
        bottom: -150px;
        right: -100px;
        animation-delay: -5s;
      }

      @keyframes licdFloat {
        0% { transform: translate(0, 0) scale(1); }
        100% { transform: translate(40px, 60px) scale(1.12); }
      }

      .licd-glass {
        position: relative;
        background: var(--lg-bg);
        backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-sat));
        -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-sat));
        border: 1px solid var(--lg-border);
        border-radius: 24px;
        box-shadow:
          0 8px 32px rgba(0, 0, 0, 0.38),
          inset 0 1px 1px rgba(255, 255, 255, 0.35),
          inset 0 -1px 1px rgba(255, 255, 255, 0.08);
        overflow: hidden;
        transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
      }

      .licd-glass::before {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(
          600px circle at var(--mouse-x) var(--mouse-y),
          rgba(255, 255, 255, 0.14),
          transparent 40%
        );
        pointer-events: none;
        z-index: 1;
      }

      .licd-glass:hover {
        border-color: rgba(255, 255, 255, 0.4);
      }

      .licd-card {
        padding: 24px;
        z-index: 2;
      }

      .licd-btn {
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.28);
        color: var(--lg-text);
        padding: 10px 20px;
        border-radius: 14px;
        cursor: pointer;
        font-weight: 500;
        backdrop-filter: blur(10px);
        transition: all 0.2s ease;
      }

      .licd-btn:hover {
        background: rgba(255, 255, 255, 0.24);
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(0, 242, 254, 0.25);
      }

      .licd-input {
        width: 100%;
        background: rgba(0, 0, 0, 0.25);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        padding: 12px 16px;
        color: #fff;
        outline: none;
      }

      .licd-input:focus {
        border-color: var(--lg-accent);
        box-shadow: 0 0 0 3px rgba(0, 242, 254, 0.18);
      }
    `;
  }

  // 2. Atualiza a posição do reflexo de luz em tempo real
  initMouseLightTracker() {
    if (!this._isBrowser() || this._handlePointerMove) return;

    this._handlePointerMove = (e) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };

    window.addEventListener('pointermove', this._handlePointerMove, { passive: true });
  }

  // 3. Monta os orbes ambientais em um nó próprio sem alterar o DOM gerenciado pelo React
  mountAmbientOrbs(container = null) {
    if (!this._isBrowser()) return null;

    if (this._orbsContainer && this._orbsContainer.isConnected) {
      return this._orbsContainer;
    }

    const layer = document.createElement('div');
    layer.className = 'licd-ambient-layer';
    layer.setAttribute('aria-hidden', 'true');

    const orb1 = document.createElement('div');
    orb1.className = 'licd-ambient-orb licd-orb-1';

    const orb2 = document.createElement('div');
    orb2.className = 'licd-ambient-orb licd-orb-2';

    layer.appendChild(orb1);
    layer.appendChild(orb2);

    const target = container instanceof HTMLElement ? container : document.body;
    target.appendChild(layer);
    this._orbsContainer = layer;

    return layer;
  }

  // 4. Cria um elemento DOM Liquid Glass isolado (para refs não gerenciadas diretamente por JSX)
  createCard({ title = '', bodyHTML = '', footerHTML = '' } = {}) {
    if (!this._isBrowser()) return null;

    const card = document.createElement('div');
    card.className = 'licd-glass licd-card';

    if (title) {
      const h3 = document.createElement('h3');
      h3.style.marginBottom = '12px';
      h3.style.fontSize = '1.05rem';
      h3.textContent = title;
      card.appendChild(h3);
    }

    const bodyDiv = document.createElement('div');
    bodyDiv.className = 'licd-card-body';
    bodyDiv.innerHTML = bodyHTML;
    card.appendChild(bodyDiv);

    if (footerHTML) {
      const footerDiv = document.createElement('div');
      footerDiv.style.marginTop = '16px';
      footerDiv.innerHTML = footerHTML;
      card.appendChild(footerDiv);
    }

    return card;
  }

  // 5. Limpeza segura ao desmontar o componente no React
  destroy() {
    if (!this._isBrowser()) return;

    if (this._handlePointerMove) {
      window.removeEventListener('pointermove', this._handlePointerMove);
      this._handlePointerMove = null;
    }

    if (this._orbsContainer && this._orbsContainer.parentNode) {
      this._orbsContainer.parentNode.removeChild(this._orbsContainer);
      this._orbsContainer = null;
    }
  }
}