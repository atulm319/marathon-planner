import './style.css';
import { createIcons, Activity, Calendar, Target, Award, ArrowRight, Zap, TrendingUp, MessageSquare, Shield, Clock, Dumbbell, Bike, Utensils, CheckCircle2, ChevronDown, ChevronUp, Leaf, Coffee, Scale, AlertCircle } from 'lucide';
import Chart from 'chart.js/auto';
import { supabase } from './src/supabase';

let currentStats = null;
let activeTab = 'dashboard';
let expandedWeek = 1;

async function init() {
  const app = document.querySelector('#app');
  app.innerHTML = `<div class="loading-screen"><div class="loader"></div><p>Syncing with Supabase Cloud...</p></div>`;

  try {
    const { data, error } = await supabase
      .from('marathon_stats')
      .select('stats')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.warn("Supabase Fetch Error:", error.message);
      throw error;
    }

    if (data) {
      currentStats = data.stats;
      console.log("Loaded from Supabase");
      renderApp();
    } else {
      throw new Error("No data found in marathon_stats table");
    }
  } catch (err) {
    console.error("Initialization error:", err);
    renderErrorState(err.message);
  }
}

function renderErrorState(errorMsg) {
  const app = document.querySelector('#app');
  app.innerHTML = `
    <div class="error-container">
      <i data-lucide="alert-circle" style="width: 48px; height: 48px; color: var(--error)"></i>
      <h1>Connection Issue</h1>
      <p>The dashboard couldn't connect to your data cloud.</p>
      <div class="error-box">
        <code>Error: ${errorMsg}</code>
      </div>
      <div style="margin-top: 2rem; font-size: 0.8rem; color: var(--text-muted); text-align: left;">
        <strong>Quick Fix:</strong>
        <ul style="margin-top: 0.5rem; line-height: 1.5">
          <li>1. Ensure <code>npm run sync</code> was successful locally.</li>
          <li>2. Check <code>VITE_SUPABASE_ANON_KEY</code> in Vercel settings.</li>
          <li>3. Ensure you have <strong>Redeployed</strong> in Vercel after adding keys.</li>
        </ul>
      </div>
      <button class="btn" style="margin-top: 2rem;" onclick="location.reload()">Retry Connection</button>
    </div>
  `;
  createIcons({ icons: { AlertCircle } });
}

function renderApp() {
  const stats = currentStats;
  const marathonDate = new Date('2026-11-14');
  const today = new Date();
  const diffDays = Math.ceil(Math.abs(marathonDate - today) / (1000 * 60 * 60 * 24));
  
  document.querySelector('#app').innerHTML = `
    <div class="container">
      <nav class="top-nav">
        <div class="nav-brand">
          <i data-lucide="shield" class="brand-icon"></i>
          <span>Marathon Pro <span class="goal-tag">3:20 Goal</span></span>
        </div>
        <div class="nav-links">
          <button class="nav-btn ${activeTab === 'dashboard' ? 'active' : ''}" onclick="window.switchTab('dashboard')">
            <i data-lucide="trending-up"></i> Performance
          </button>
          <button class="nav-btn ${activeTab === 'plan' ? 'active' : ''}" onclick="window.switchTab('plan')">
            <i data-lucide="calendar"></i> Training Plan
          </button>
          <button class="nav-btn ${activeTab === 'strength' ? 'active' : ''}" onclick="window.switchTab('strength')">
            <i data-lucide="dumbbell"></i> Strength
          </button>
          <button class="nav-btn ${activeTab === 'nutrition' ? 'active' : ''}" onclick="window.switchTab('nutrition')">
            <i data-lucide="utensils"></i> Nutrition
          </button>
          <button class="nav-btn ${activeTab === 'coach' ? 'active' : ''}" onclick="window.switchTab('coach')">
            <i data-lucide="message-square"></i> AI Coach
          </button>
        </div>
      </nav>

      <div class="marathon-countdown">
        <div class="countdown-box">
          <div class="countdown-value">${diffDays}</div>
          <div class="countdown-label">Days to Richmond</div>
        </div>
        <div class="countdown-phase">
          Phase: <span class="phase-highlight">${diffDays > 112 ? 'Base Building' : 'Marathon Block'}</span>
        </div>
      </div>

      <div id="tab-content">
        ${renderTabContent(stats)}
      </div>
    </div>
  `;

  window.switchTab = (tab) => { activeTab = tab; renderApp(); };
  window.toggleWeek = (week) => { expandedWeek = expandedWeek === week ? null : week; renderApp(); };

  createIcons({
    icons: { Activity, Calendar, Target, Award, ArrowRight, Zap, TrendingUp, MessageSquare, Shield, Clock, Dumbbell, Bike, Utensils, CheckCircle2, ChevronDown, ChevronUp, Leaf, Coffee, Scale, AlertCircle }
  });
  
  if (activeTab === 'dashboard') renderCharts(stats);
  if (activeTab === 'plan') renderPlan(generatePlan(stats));
}

function renderTabContent(stats) {
  if (activeTab === 'dashboard') return renderDashboard(stats);
  if (activeTab === 'plan') return renderPlanView(stats);
  if (activeTab === 'strength') return renderStrengthView();
  if (activeTab === 'nutrition') return renderNutritionView();
  if (activeTab === 'coach') return renderCoachView(stats);
}

function renderDashboard(stats) {
  return `
    <div class="stats-grid">
      <div class="stat-card animate-fade-in highlight-card">
        <div class="stat-label">Running Streak</div>
        <div class="stat-value" style="color: var(--accent)">${stats.streak}<span class="stat-unit">days</span></div>
        <div class="stat-meta">Status: Active</div>
      </div>
      <div class="stat-card animate-fade-in" style="animation-delay: 0.1s">
        <div class="stat-label">Weight Journey</div>
        <div class="stat-value">${stats.weight.current}<span class="stat-unit">lbs</span></div>
        <div class="stat-meta">Goal: 178 lbs</div>
      </div>
      <div class="stat-card animate-fade-in" style="animation-delay: 0.2s">
        <div class="stat-label">Protein Target</div>
        <div class="stat-value">140<span class="stat-unit">g/day</span></div>
        <div class="stat-meta">Status: Online Sync</div>
      </div>
      <div class="stat-card animate-fade-in" style="animation-delay: 0.3s">
        <div class="stat-label">Current Avg Pace</div>
        <div class="stat-value">${stats.avgPaceMinMile}<span class="stat-unit">/mi</span></div>
        <div class="stat-meta">Target: 7:38/mi</div>
      </div>
    </div>

    <div class="main-content" style="grid-template-columns: 1fr 1fr; margin-bottom: 2rem;">
      <div class="panel">
        <h2 class="panel-title"><i data-lucide="trending-up"></i> Long-Term History</h2>
        <div style="height: 250px;"><canvas id="historyChart"></canvas></div>
      </div>
      <div class="panel">
        <h2 class="panel-title"><i data-lucide="activity"></i> Heart Rate Distribution</h2>
        <div style="height: 250px;"><canvas id="hrChart"></canvas></div>
      </div>
    </div>

    <div class="panel highlight-panel">
      <h2 class="panel-title" style="color: var(--accent)"><i data-lucide="award"></i> Hall of Fame: Personal Records</h2>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-top: 1rem;">
        ${stats.personalRecords.map(pr => `
          <div class="pr-card">
            <div class="pr-type">${pr.type.replace('Best ', '').replace(' Run', '')}</div>
            <div class="pr-value">${pr.value}</div>
            <div class="pr-date">${new Date(pr.date).getFullYear()}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderCoachView(stats) {
  const weightToLose = stats.weight.current - stats.weight.target;
  return `
    <div class="coach-container">
      <div class="coach-chat panel">
        <h2 class="panel-title"><i data-lucide="message-square"></i> AI Coach Data Analysis</h2>
        <div class="chat-bubbles" id="chat-container">
          <div class="bubble bot">Atul, your 3:20 roadmap is fully synced.</div>
          <div class="bubble bot">We are ${weightToLose} lbs away from racing weight. Dropping this will improve your pace by approx **45s/mile**.</div>
        </div>
        <div class="chat-input-area">
          <input type="text" placeholder="Analyze my data..." id="coach-input">
          <button class="btn" onclick="window.askCoach()">Analyze</button>
        </div>
      </div>
      <div class="coach-metrics panel">
        <h2 class="panel-title"><i data-lucide="scale"></i> VDOT Engine</h2>
        <div class="vdot-card" style="text-align: center; padding: 1.5rem; background: rgba(56, 189, 248, 0.05); border-radius: 1rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted)">Projected VDOT</div>
          <div style="font-size: 3rem; font-weight: 800; color: var(--accent)">46.8</div>
        </div>
      </div>
    </div>
  `;
}

window.askCoach = () => {
  const input = document.querySelector('#coach-input');
  if (!input.value) return;
  const chat = document.querySelector('#chat-container');
  const userB = document.createElement('div');
  userB.className = 'bubble user';
  userB.innerText = input.value;
  chat.appendChild(userB);
  setTimeout(() => {
    const botB = document.createElement('div');
    botB.className = 'bubble bot';
    botB.innerText = "Analyzing your historical Zone 3 drift... Stick to Zone 2 for 85% of your volume.";
    chat.appendChild(botB);
    chat.scrollTop = chat.scrollHeight;
  }, 1000);
  input.value = '';
};

function renderPlanView(stats) {
  return `<div class="panel"><h2 class="panel-title"><i data-lucide="calendar"></i> Master Plan</h2><div id="plan-content"></div></div>`;
}

function renderStrengthView() {
  return `<div class="panel"><h2 class="panel-title"><i data-lucide="dumbbell"></i> Strength</h2><p>Routine A: Mon | Routine B: Wed</p></div>`;
}

function renderNutritionView() {
  return `<div class="panel"><h2 class="panel-title"><i data-lucide="utensils"></i> Nutrition</h2><p>140g Protein | No Dairy (Except Eggs)</p></div>`;
}

function generatePlan(stats) {
  const weeks = 28;
  const plan = [];
  let baseMileage = 25;
  for (let i = 1; i <= weeks; i++) {
    const isMarathonPhase = i > 12;
    const isStepBack = i % 4 === 0;
    const mileage = isMarathonPhase ? (baseMileage + (i-12)*1.5)*(isStepBack?0.8:1) : baseMileage*(isStepBack?0.8:1);
    const daily = [
      { day: 'Mon', work: 'Run + Str A', dist: (mileage * 0.1).toFixed(1) },
      { day: 'Tue', work: 'Run', dist: (mileage * 0.15).toFixed(1) },
      { day: 'Wed', work: 'Run + Str B', dist: (mileage * 0.1).toFixed(1) },
      { day: 'Thu', work: 'Run', dist: (mileage * 0.15).toFixed(1) },
      { day: 'Fri', work: 'Run', dist: (mileage * 0.15).toFixed(1) },
      { day: 'Sat', work: 'Run + Stretch', dist: (mileage * 0.1).toFixed(1) },
      { day: 'Sun', work: 'Long Run', dist: (mileage * 0.25).toFixed(1) }
    ];
    plan.push({ week: i, phase: isMarathonPhase?'Marathon':'Base', totalMi: mileage.toFixed(1), longRun: (mileage*0.25).toFixed(1), daily, isStepBack });
    if (!isStepBack && i < 26) baseMileage += 1.2;
  }
  return plan;
}

function renderPlan(plan) {
  const container = document.getElementById('plan-content');
  if (!container) return;
  let html = `<div class="plan-list">`;
  plan.forEach(w => {
    const isExpanded = expandedWeek === w.week;
    html += `<div class="plan-week-card"><div class="week-header" onclick="window.toggleWeek(${w.week})"><div class="week-num">W${w.week}</div><div><strong>${w.totalMi} mi</strong></div><i data-lucide="${isExpanded ? 'chevron-up' : 'chevron-down'}"></i></div>${isExpanded ? `<div class="week-details"><div class="daily-grid">${w.daily.map(d => `<div class="daily-item"><span class="day-label">${d.day}</span><span class="day-dist">${d.dist}</span></div>`).join('')}</div></div>` : ''}</div>`;
  });
  html += `</div>`;
  container.innerHTML = html;
  createIcons({ icons: { ChevronDown, ChevronUp } });
}

function renderCharts(stats) {
  const histCtx = document.getElementById('historyChart')?.getContext('2d');
  if (histCtx) {
    new Chart(histCtx, {
      type: 'line',
      data: {
        labels: stats.historyTrend.map(h => h.year),
        datasets: [
          { label: 'Pace', data: stats.historyTrend.map(h => h.avgPace), borderColor: '#38bdf8', yAxisID: 'y' },
          { label: 'Z3 %', data: stats.historyTrend.map(h => h.z3Percent), borderColor: '#fbbf24', borderDash: [5, 5], yAxisID: 'y1' }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { position: 'left' }, y1: { position: 'right', grid: { drawOnChartArea: false } } } }
    });
  }
  const hrCtx = document.getElementById('hrChart')?.getContext('2d');
  if (hrCtx) {
    new Chart(hrCtx, {
      type: 'bar',
      data: {
        labels: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'],
        datasets: [{ data: stats.hrDistribution, backgroundColor: ['#94a3b8', '#22c55e', '#f59e0b', '#ef4444', '#991b1b'] }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
  }
}

init();
