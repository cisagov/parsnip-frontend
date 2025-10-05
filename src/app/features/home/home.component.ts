import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  template: `
    <div class="landing-page">
      <div class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title">
            <span class="title-main">PARSNIP</span>
            <span class="title-sub">Parser Builder</span>
          </h1>
          <p class="hero-description">
            Build powerful network protocol parsers with an intuitive visual interface.
            Define enums, bitfields, and complex object structures — no coding required.
          </p>
          <div class="hero-actions">
            <button class="btn-primary btn-large" (click)="getStarted()">
              <span class="btn-icon">🚀</span>
              Get Started
            </button>
            <button class="btn-secondary btn-large" (click)="viewFiles()">
              <span class="btn-icon">📁</span>
              View Parsers
            </button>
          </div>
        </div>
      </div>

      <div class="features-section">
        <h2 class="section-title">Features</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">🔢</div>
            <h3 class="feature-title">Enumerations</h3>
            <p class="feature-description">
              Define named values for protocol fields with customizable sizes and references.
            </p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🔲</div>
            <h3 class="feature-title">Bitfields</h3>
            <p class="feature-description">
              Create compact bit-level data structures with precise field positioning.
            </p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">📦</div>
            <h3 class="feature-title">Objects</h3>
            <p class="feature-description">
              Build complex nested structures with references to other components.
            </p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🔍</div>
            <h3 class="feature-title">Review</h3>
            <p class="feature-description">
              Validate your parser configuration with comprehensive validation checks.
            </p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">📤</div>
            <h3 class="feature-title">Export</h3>
            <p class="feature-description">
              Export your parser definitions as JSON for use in your applications.
            </p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🎨</div>
            <h3 class="feature-title">Visual Builder</h3>
            <p class="feature-description">
              Intuitive UI for building parsers without writing configuration files.
            </p>
          </div>
        </div>
      </div>

      <div class="workflow-section">
        <h2 class="section-title">How It Works</h2>
        <div class="workflow-steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h3>Create Parser</h3>
              <p>Start by defining your parser's basic configuration and protocol settings.</p>
            </div>
          </div>
          
          <div class="step-arrow">→</div>
          
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h3>Add Components</h3>
              <p>Build enums, bitfields, and objects to define your protocol structure.</p>
            </div>
          </div>
          
          <div class="step-arrow">→</div>
          
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h3>Review & Export</h3>
              <p>Validate your configuration and export it for use in your applications.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="cta-section">
        <h2 class="cta-title">Ready to Build Your Parser?</h2>
        <p class="cta-description">Get started in seconds with our step-by-step guide.</p>
        <button class="btn-primary btn-large" (click)="getStarted()">
          <span class="btn-icon">🚀</span>
          Get Started Now
        </button>
      </div>
    </div>
  `,
  styles: [`
    .landing-page {
      width: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .hero-section {
      min-height: calc(100vh - 64px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 60px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      position: relative;
      overflow: hidden;
    }

    .hero-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
      pointer-events: none;
    }

    .hero-content {
      max-width: 800px;
      text-align: center;
      position: relative;
      z-index: 1;
    }

    .hero-title {
      margin: 0 0 24px 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .title-main {
      font-size: 72px;
      font-weight: 700;
      letter-spacing: 8px;
      color: white;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      animation: fadeInUp 0.8s ease-out;
    }

    .title-sub {
      font-size: 28px;
      font-weight: 400;
      color: rgba(255, 255, 255, 0.9);
      letter-spacing: 2px;
      animation: fadeInUp 0.8s ease-out 0.2s both;
    }

    .hero-description {
      font-size: 20px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.9);
      margin: 0 0 40px 0;
      animation: fadeInUp 0.8s ease-out 0.4s both;
    }

    .hero-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      animation: fadeInUp 0.8s ease-out 0.6s both;
    }

    .btn-primary, .btn-secondary {
      padding: 16px 32px;
      border-radius: 8px;
      border: none;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.3s;
    }

    .btn-primary {
      background: white;
      color: #667eea;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 30px rgba(0, 0, 0, 0.3);
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      backdrop-filter: blur(10px);
    }

    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: translateY(-2px);
    }

    .btn-large {
      font-size: 18px;
      padding: 18px 36px;
    }

    .btn-icon {
      font-size: 24px;
    }

    .features-section, .workflow-section, .cta-section {
      background: white;
      padding: 80px 24px;
    }

    .features-section {
      background: #f8f9fa;
    }

    .section-title {
      text-align: center;
      font-size: 42px;
      font-weight: 700;
      margin: 0 0 60px 0;
      color: #2C3034;
    }

    .features-grid {
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 32px;
    }

    .feature-card {
      background: white;
      padding: 32px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transition: all 0.3s;
    }

    .feature-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .feature-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .feature-title {
      font-size: 24px;
      font-weight: 600;
      margin: 0 0 12px 0;
      color: #2C3034;
    }

    .feature-description {
      font-size: 16px;
      line-height: 1.6;
      color: #666;
      margin: 0;
    }

    .workflow-section {
      background: white;
    }

    .workflow-steps {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 24px;
      flex-wrap: wrap;
    }

    .step {
      flex: 1;
      min-width: 250px;
      max-width: 350px;
      background: #f8f9fa;
      padding: 32px;
      border-radius: 12px;
      text-align: center;
    }

    .step-number {
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      font-weight: 700;
      margin: 0 auto 20px;
    }

    .step-content h3 {
      font-size: 22px;
      font-weight: 600;
      margin: 0 0 12px 0;
      color: #2C3034;
    }

    .step-content p {
      font-size: 16px;
      line-height: 1.6;
      color: #666;
      margin: 0;
    }

    .step-arrow {
      font-size: 32px;
      color: #667eea;
      font-weight: 700;
    }

    .cta-section {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-align: center;
    }

    .cta-title {
      font-size: 42px;
      font-weight: 700;
      margin: 0 0 16px 0;
    }

    .cta-description {
      font-size: 20px;
      margin: 0 0 32px 0;
      opacity: 0.9;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 768px) {
      .title-main {
        font-size: 48px;
      }

      .title-sub {
        font-size: 20px;
      }

      .hero-description {
        font-size: 16px;
      }

      .hero-actions {
        flex-direction: column;
      }

      .workflow-steps {
        flex-direction: column;
      }

      .step-arrow {
        transform: rotate(90deg);
      }
    }
  `]
})
export class HomeComponent {
  constructor(private router: Router) {}

  getStarted() {
    this.router.navigate(['/instructions']);
  }

  viewFiles() {
    this.router.navigate(['/files']);
  }
}

