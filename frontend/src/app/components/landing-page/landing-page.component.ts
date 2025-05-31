import { Component } from '@angular/core';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  template: `
    <div class="landing-container">
      <div class="hero-section">
        <div class="logo-circle"></div>
        <h1 class="title">PARSNIP</h1>
        <p class="subtitle">
          Mauris porttitor leo ligula, eget tincidunt felis interdum at. Curabitur euismod eu tortor vel posuere.
          Vivamus a nisl consequat, cursus dui ac, pharetra turpis
        </p>
      </div>
    </div>
  `,
  styles: [`
    .landing-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 2rem;
      background-color: #f8f9fa;
    }

    .hero-section {
      text-align: center;
      max-width: 600px;
      
      .logo-circle {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        background-color: #bdc3c7;
        margin: 0 auto 2rem auto;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      }
      
      .title {
        font-size: 3.5rem;
        font-weight: 700;
        color: #2c3e50;
        margin: 0 0 1.5rem 0;
        letter-spacing: 0.1em;
        line-height: 1.1;
      }
      
      .subtitle {
        font-size: 1.1rem;
        color: #5a6c7d;
        line-height: 1.6;
        margin: 0;
        max-width: 500px;
        margin-left: auto;
        margin-right: auto;
      }
    }

    @media (max-width: 768px) {
      .hero-section {
        .logo-circle {
          width: 100px;
          height: 100px;
          margin-bottom: 1.5rem;
        }
        
        .title {
          font-size: 2.5rem;
        }
        
        .subtitle {
          font-size: 1rem;
        }
      }
    }

    @media (max-width: 480px) {
      .hero-section {
        .title {
          font-size: 2rem;
        }
        
        .subtitle {
          font-size: 0.9rem;
        }
      }
    }
  `]
})
export class LandingPageComponent { } 