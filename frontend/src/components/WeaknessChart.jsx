import { useEffect, useRef } from 'react'
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
} from 'chart.js'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)
Chart.defaults.font.family = '"Inter", "IBM Plex Sans Arabic", system-ui, sans-serif'
Chart.defaults.font.size = 13

const BONE = '#E8E4DC'
const STEEL = '#3A3A40'
const LINE = '#2A2A2E'
const ASH = '#8A8A90'

// Splits a long label into several short lines (Chart.js draws an array as multi-line)
function wrapLabel(text, max = 14) {
  const lines = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (next.length > max && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function WeaknessChart({ topics, rtl, ariaLabel }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const sorted = [...topics].sort((a, b) => b.weakness - a.weakness)

    const chart = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: sorted.map((topic) => wrapLabel(topic.label)),
        datasets: [
          {
            data: sorted.map((topic) => topic.weakness),
            backgroundColor: sorted.map((_, i) => (i < 3 ? BONE : STEEL)),
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          tooltip: { rtl, textDirection: rtl ? 'rtl' : 'ltr' },
        },
        scales: {
          x: {
            min: 0,
            max: 100,
            reverse: rtl,
            grid: { color: LINE },
            ticks: { color: ASH },
          },
          y: {
            position: rtl ? 'right' : 'left',
            grid: { display: false },
            ticks: { color: BONE },
          },
        },
      },
    })

    return () => chart.destroy()
  }, [topics, rtl])

  return (
    <div className="h-[440px]">
      <canvas ref={canvasRef} role="img" aria-label={ariaLabel} />
    </div>
  )
}

export default WeaknessChart
