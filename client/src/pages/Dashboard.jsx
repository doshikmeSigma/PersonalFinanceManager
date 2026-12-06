import React, { useEffect, useState } from 'react';
import { Chart, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { api, query } from '../api/client';
import { useSettings } from '../store/settings';
import { notifyError } from '../store/toast';
import { formatMoney } from '../utils/money';
import { currentPeriod, monthBounds, formatPeriod } from '../utils/date';

Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function Dashboard() {
  const currency = useSettings((state) => state.baseCurrency);
  const theme = useSettings((state) => state.theme);
  const [period, setPeriod] = useState(currentPeriod());
  const [groupBy, setGroupBy] = useState('day');
  const [summary, setSummary] = useState(null);
  const [forecast, setForecast] = useState(null);

  useEffect(() => {
    if (!period) {
      setSummary(null);
      return;
    }
    const bounds = monthBounds(period);
    api.get('/stats/summary' + query({ ...bounds, group_by: groupBy })).then(setSummary).catch(notifyError);
  }, [period, groupBy, currency]);

  useEffect(() => {
    api.get('/stats/forecast').then(setForecast).catch(notifyError);
  }, [currency]);

  const textColor = theme === 'dark' ? '#f3f4f6' : '#1f2933';
  const gridColor = theme === 'dark' ? '#374151' : '#e5e7eb';
  const legend = { labels: { color: textColor } };

  const pieOptions = {
    maintainAspectRatio: false,
    plugins: { legend: legend },
  };

  const barOptions = {
    maintainAspectRatio: false,
    plugins: { legend: legend },
    scales: {
      x: { ticks: { color: textColor }, grid: { color: gridColor } },
      y: { ticks: { color: textColor }, grid: { color: gridColor } },
    },
  };

  const pie = summary && {
    labels: summary.by_category.map((item) => item.name),
    datasets: [
      {
        data: summary.by_category.map((item) => item.amount / 100),
        backgroundColor: summary.by_category.map((item) => item.color),
        borderColor: theme === 'dark' ? '#1f2937' : '#ffffff',
      },
    ],
  };

  const bar = summary && {
    labels: summary.by_period.map((item) => item.period),
    datasets: [
      {
        label: 'Доходы',
        data: summary.by_period.map((item) => item.income / 100),
        backgroundColor: '#22c55e',
      },
      {
        label: 'Расходы',
        data: summary.by_period.map((item) => item.expense / 100),
        backgroundColor: '#ef4444',
      },
    ],
  };

  return (
    <div>
      <div className="card row">
        <div>
          <label>Месяц</label>
          <input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} />
        </div>
        <div>
          <label>Группировка</label>
          <select value={groupBy} onChange={(event) => setGroupBy(event.target.value)}>
            <option value="day">По дням</option>
            <option value="month">По месяцам</option>
          </select>
        </div>
        <div>
          <label>&nbsp;</label>
          <button className="small" onClick={() => setPeriod(currentPeriod())}>Текущий месяц</button>
        </div>
      </div>

      {!period && <div className="card muted">Выберите месяц, чтобы увидеть статистику.</div>}

      {summary && (
        <div className="grid three">
          <div className="card">
            <div className="muted">Доходы</div>
            <div className="big amount-in">{formatMoney(summary.income, summary.currency)}</div>
          </div>
          <div className="card">
            <div className="muted">Расходы</div>
            <div className="big amount-out">{formatMoney(summary.expense, summary.currency)}</div>
          </div>
          <div className="card">
            <div className="muted">Остаток</div>
            <div className="big">{formatMoney(summary.balance, summary.currency)}</div>
          </div>
        </div>
      )}

      {summary && summary.unconverted_count > 0 && (
        <div className="card muted">
          Часть операций ({summary.unconverted_count}) не пересчитана: нет курса валюты на дату.
        </div>
      )}

      {period && (
        <div className="grid two">
          <div className="card">
            <h3>Расходы по категориям</h3>
            {pie && pie.labels.length ? (
              <div className="chart-box"><Pie key={theme} data={pie} options={pieOptions} /></div>
            ) : (
              <div className="muted">Нет расходов за период</div>
            )}
          </div>
          <div className="card">
            <h3>Динамика</h3>
            {bar && bar.labels.length ? (
              <div className="chart-box"><Bar key={theme} data={bar} options={barOptions} /></div>
            ) : (
              <div className="muted">Нет операций за период</div>
            )}
          </div>
        </div>
      )}

      {forecast && (
        <div className="card">
          <h3>Прогноз на {formatPeriod(forecast.month)}</h3>
          <div className="big">{formatMoney(forecast.total, forecast.currency)}</div>
          <div className="muted">
            Метод: медиана, использовано месяцев: {forecast.months_used} из {forecast.months_window.length}
          </div>
          <table>
            <tbody>
              {forecast.by_category.map((item) => (
                <tr key={item.category_id}>
                  <td>{item.name}</td>
                  <td>{formatMoney(item.amount, forecast.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}