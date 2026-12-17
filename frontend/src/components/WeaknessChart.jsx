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

const BONE = '#E8E4DC'
const STEEL = '#3A3A40'
const LINE = '#2A2A2E'
const ASH = '#8A8A90'

function WeaknessChart({ topics }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const sorted = [...topics].sort((a, b) => b.weakness - a.weakness)

    const chart = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: sorted.map((t) => t.name),
        datasets: [
          {
            data: sorted.map((t) => t.weakness),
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
        scales: {
          x: { min: 0, max: 100, grid: { color: LINE }, ticks: { color: ASH } },
          y: { grid: { display: false }, ticks: { color: BONE } },
        },
      },
    })

    return () => chart.destroy()
  }, [topics])

  return (
    <div className="h-[420px]">
      <canvas ref={canvasRef} role="img" aria-label="Weakness score per topic" />
    </div>
  )
}

export default WeaknessChart