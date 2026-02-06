import './style.css'
import { fetchFinancialAnalysis } from './api.js'
import { Chart } from 'chart.js'
import { marked } from 'marked'

const analyzeBtn = document.querySelector('#analyze-btn')
const resultArea = document.querySelector('#result-area')
const analysisContent = document.querySelector('#analysis-content')
const statusDiv = document.querySelector('.analysis-status')
const chartSection = document.querySelector('#chart-section')
const canvas = document.querySelector('#wealth-chart')

let myChart = null;

const PROMPT = `
Analyze the current stock market participation and earnings distribution across different socioeconomic classes:
1. Billionaires
2. Middle Class
3. Lower Middle Class

Provide a detailed report in two parts:
Part 1: A markdown report with a comparative analysis table.
Part 2: A JSON block at the end with the following format for a bar chart:
{
  "chartData": {
    "labels": ["Billionaires", "Middle Class", "Lower Middle Class"],
    "values": [percentage1, percentage2, percentage3] 
  }
}
Percentages should represent "Share of Total Market Value".

Example table format:
| Metric | Billionaires | Middle Class | Lower Middle Class |
| :--- | :--- | :--- | :--- |
| Share of Total Market Value | ~54% | ~8% | < 1% |

Focus on specific financial sources and trends.
`

function renderChart(data) {
  if (myChart) {
    myChart.destroy();
  }

  myChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Market Share (%)',
        data: data.values,
        backgroundColor: [
          'rgba(168, 85, 247, 0.6)',
          'rgba(99, 102, 241, 0.6)',
          'rgba(59, 130, 246, 0.6)'
        ],
        borderColor: [
          '#a855f7',
          '#6366f1',
          '#3b82f6'
        ],
        borderWidth: 2,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255, 255, 255, 0.1)' },
          ticks: { color: '#94a3b8' }
        },
        x: {
          grid: { display: false },
          ticks: { color: '#94a3b8' }
        }
      }
    }
  });
}

async function runAnalysis() {
  analyzeBtn.disabled = true
  analyzeBtn.classList.add('loading')
  resultArea.classList.remove('hidden')
  analysisContent.textContent = ''
  statusDiv.classList.remove('hidden')
  chartSection.classList.add('hidden')

  try {
    const rawResponse = await fetchFinancialAnalysis(PROMPT)

    // Split markdown and JSON
    const jsonMatch = rawResponse.match(/```json\n([\s\S]*?)\n```/) || rawResponse.match(/{[\s\S]*?}/);
    let markdown = rawResponse;
    let chartData = null;

    if (jsonMatch) {
      try {
        chartData = JSON.parse(jsonMatch[1] || jsonMatch[0]);
        markdown = rawResponse.replace(jsonMatch[0], '').replace(/```json|```/g, '');
      } catch (e) {
        console.warn("Failed to parse chart data", e);
      }
    }

    // Render Markdown using Marked
    analysisContent.innerHTML = marked.parse(markdown);

    // Render Chart if data exists
    if (chartData && chartData.chartData) {
      chartSection.classList.remove('hidden');
      renderChart(chartData.chartData);
    }

    statusDiv.classList.add('hidden')
  } catch (error) {
    analysisContent.innerHTML = `<div style="color: #ef4444;">Error generating report. Please check your API key and network connection.</div>`
    statusDiv.classList.add('hidden')
  } finally {
    analyzeBtn.disabled = false
    analyzeBtn.classList.remove('loading')
  }
}

analyzeBtn.addEventListener('click', runAnalysis)
