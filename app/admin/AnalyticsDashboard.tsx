"use client";

import { useMemo, useState } from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { AnalyticsData } from "../../lib/analytics";
import styles from "./analytics.module.css";

// =========================================
// BSN — ANALYTICS DASHBOARD
// =========================================

type Props = {
  data: AnalyticsData;
};

const PERIODS = [7, 30, 90] as const;

const COLORS = [
  "#f5f5f5",
  "#999999",
  "#555555",
  "#303030",
];

const formatNumber = new Intl.NumberFormat("en-US");

const tooltipStyle = {
  backgroundColor: "#151515",
  border: "1px solid #333333",
  borderRadius: "6px",
  color: "#ffffff",
  fontSize: "11px",
};

// =========================================
// DATE UTILITIES
// =========================================

function getDate(today: string, offset: number) {
  const date = new Date(`${today}T12:00:00Z`);

  date.setUTCDate(date.getUTCDate() - offset);

  return date.toISOString().slice(0, 10);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}

function pageName(pathname: string) {
  if (pathname === "/") return "Homepage";

  return pathname
    .split("/")
    .filter(Boolean)
    .map(
      (part) =>
        part.charAt(0).toUpperCase() +
        part.slice(1).replace(/-/g, " ")
    )
    .join(" / ");
}

// =========================================
// MAIN COMPONENT
// =========================================

export default function AnalyticsDashboard({
  data,
}: Props) {
  const [period, setPeriod] = useState<7 | 30 | 90>(7);

  // =========================================
  // CALCULATE STATISTICS
  // =========================================

  const analytics = useMemo(() => {
    const start = getDate(data.today, period - 1);

    const events = data.rows.filter(
      (row) =>
        row.day >= start &&
        row.day <= data.today
    );

    const total = (eventType: string) =>
      events
        .filter((row) => row.event_type === eventType)
        .reduce((sum, row) => sum + row.total, 0);

    const pageViews = total("page_view");
    const popupViews = total("popup_view");
    const popupClicks = total("popup_click");
    const popupCloses = total("popup_close");

    const clickRate =
      popupViews > 0
        ? (popupClicks / popupViews) * 100
        : null;

    // DAILY TRAFFIC

    const daily = Array.from(
      { length: period },
      (_, index) => {
        const day = getDate(
          data.today,
          period - index - 1
        );

        const views = events
          .filter(
            (row) =>
              row.day === day &&
              row.event_type === "page_view"
          )
          .reduce((sum, row) => sum + row.total, 0);

        return {
          day,
          date: formatDate(day),
          views,
        };
      }
    );

    // POPULAR PAGES

    const pageMap = new Map<string, number>();

    for (const row of events) {
      if (row.event_type !== "page_view") continue;

      pageMap.set(
        row.pathname,
        (pageMap.get(row.pathname) ?? 0) +
          row.total
      );
    }

    const pages = Array.from(
      pageMap.entries()
    )
      .map(([pathname, views]) => ({
        pathname,
        name: pageName(pathname),
        views,
        percentage:
          pageViews > 0
            ? (views / pageViews) * 100
            : 0,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);

    // DEVICES

    const deviceMap = new Map<string, number>();

    for (const row of events) {
      if (row.event_type !== "page_view") continue;

      deviceMap.set(
        row.device,
        (deviceMap.get(row.device) ?? 0) +
          row.total
      );
    }

    const devices = Array.from(
      deviceMap.entries()
    )
      .map(([device, value]) => ({
        name:
          device.charAt(0).toUpperCase() +
          device.slice(1),
        value,
        percentage:
          pageViews > 0
            ? (value / pageViews) * 100
            : 0,
      }))
      .sort((a, b) => b.value - a.value);

    return {
      pageViews,
      popupViews,
      popupClicks,
      popupCloses,
      clickRate,
      daily,
      pages,
      devices,
    };
  }, [data, period]);

  const metrics = [
    {
      number: "01",
      label: "PAGE VIEWS",
      value: formatNumber.format(analytics.pageViews),
      description: "Recorded page views",
    },
    {
      number: "02",
      label: "POPUP IMPRESSIONS",
      value: formatNumber.format(analytics.popupViews),
      description: "Announcement displays",
    },
    {
      number: "03",
      label: "POPUP CLICKS",
      value: formatNumber.format(analytics.popupClicks),
      description: "Call-to-action interactions",
    },
    {
      number: "04",
      label: "CLICK RATE",
      value:
        analytics.clickRate === null
          ? "—"
          : `${analytics.clickRate.toFixed(1)}%`,
      description: "Clicks per impression",
    },
  ];

  return (
    <div className={styles.analytics}>

      {/* =================================
          TOOLBAR
      ================================= */}

      <div className={styles.toolbar}>

        <div className={styles.status}>
          <span />
          <div>
            <strong>Website monitoring</strong>
            <small>
              Statistics stored in Supabase
            </small>
          </div>
        </div>

        <div className={styles.periods}>
          {PERIODS.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={period === days}
              className={
                period === days
                  ? styles.periodActive
                  : ""
              }
              onClick={() => setPeriod(days)}
            >
              {days}D
            </button>
          ))}
        </div>

      </div>

      {/* =================================
          KEY METRICS
      ================================= */}

      <div className={styles.metrics}>

        {metrics.map((metric) => (
          <article
            key={metric.number}
            className={styles.metric}
          >
            <span className={styles.metricLabel}>
              {metric.number} / {metric.label}
            </span>

            <strong>{metric.value}</strong>

            <small>{metric.description}</small>
          </article>
        ))}

      </div>

      {/* =================================
          WEBSITE TRAFFIC
      ================================= */}

      <article className={styles.panel}>

        <div className={styles.panelHeader}>
          <div>
            <span>01 — TRAFFIC</span>
            <h3>Website traffic.</h3>
            <p>
              Page views over the last {period} days.
            </p>
          </div>

          <div className={styles.chartLegend}>
            <span />
            Page views
          </div>
        </div>

        <div className={styles.chart}>

          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={analytics.daily}
              margin={{
                top: 20,
                right: 12,
                left: -20,
                bottom: 10,
              }}
            >
              <defs>
                <linearGradient
                  id="bsnTrafficGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#ffffff"
                    stopOpacity={0.19}
                  />
                  <stop
                    offset="100%"
                    stopColor="#ffffff"
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#252525"
                strokeDasharray="4 5"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                minTickGap={25}
                tick={{
                  fill: "#777777",
                  fontSize: 10,
                }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#777777",
                  fontSize: 10,
                }}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "#aaaaaa" }}
                itemStyle={{ color: "#ffffff" }}
                cursor={{
                  stroke: "#555555",
                  strokeDasharray: "4 4",
                }}
              />

              <Area
                type="monotone"
                dataKey="views"
                name="Page views"
                stroke="#eeeeee"
                strokeWidth={2}
                fill="url(#bsnTrafficGradient)"
                activeDot={{
                  r: 5,
                  fill: "#ffffff",
                  stroke: "#101010",
                  strokeWidth: 3,
                }}
                animationDuration={600}
              />

            </AreaChart>
          </ResponsiveContainer>

        </div>

        <div className={styles.panelFooter}>
          <span>BSN — TRAFFIC OVERVIEW</span>
          <span>LAST {period} DAYS</span>
        </div>

      </article>

      {/* =================================
          PAGES AND DEVICES
      ================================= */}

      <div className={styles.detailsGrid}>

        {/* TOP PAGES */}

        <article className={styles.panel}>

          <div className={styles.panelHeader}>
            <div>
              <span>02 — CONTENT</span>
              <h3>Top pages.</h3>
              <p>Most viewed website pages.</p>
            </div>
          </div>

          {analytics.pages.length === 0 ? (
            <div className={styles.empty}>
              No page views recorded yet.
            </div>
          ) : (
            <div className={styles.pageList}>

              {analytics.pages.map((page, index) => (
                <div
                  key={page.pathname}
                  className={styles.pageItem}
                >

                  <div className={styles.pageInfo}>
                    <span className={styles.pageNumber}>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className={styles.pageName}>
                      <strong>{page.name}</strong>
                      <small>{page.pathname}</small>
                    </div>

                    <strong className={styles.pageViews}>
                      {formatNumber.format(page.views)}
                    </strong>
                  </div>

                  <div className={styles.progress}>
                    <div
                      style={{
                        width: `${page.percentage}%`,
                      }}
                    />
                  </div>

                </div>
              ))}

            </div>
          )}

        </article>

        {/* DEVICE DISTRIBUTION */}

        <article className={styles.panel}>

          <div className={styles.panelHeader}>
            <div>
              <span>03 — AUDIENCE</span>
              <h3>Devices.</h3>
              <p>Page views by device category.</p>
            </div>
          </div>

          {analytics.devices.length === 0 ? (
            <div className={styles.empty}>
              No device data available yet.
            </div>
          ) : (
            <>
              <div className={styles.donut}>

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <PieChart>
                    <Pie
                      data={analytics.devices}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="88%"
                      paddingAngle={3}
                      stroke="none"
                    >
                      {analytics.devices.map(
                        (device, index) => (
                          <Cell
                            key={device.name}
                            fill={
                              COLORS[index % COLORS.length]
                            }
                          />
                        )
                      )}
                    </Pie>

                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: "#ffffff" }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className={styles.donutCenter}>
                  <strong>
                    {formatNumber.format(
                      analytics.pageViews
                    )}
                  </strong>
                  <span>PAGE VIEWS</span>
                </div>

              </div>

              <div className={styles.devices}>

                {analytics.devices.map(
                  (device, index) => (
                    <div
                      key={device.name}
                      className={styles.device}
                    >
                      <span
                        className={styles.deviceDot}
                        style={{
                          backgroundColor:
                            COLORS[index % COLORS.length],
                        }}
                      />

                      <span>{device.name}</span>

                      <strong>
                        {device.percentage.toFixed(1)}%
                      </strong>
                    </div>
                  )
                )}

              </div>
            </>
          )}

        </article>

      </div>

      {/* =================================
          POPUP PERFORMANCE
      ================================= */}

      <article className={styles.panel}>

        <div className={styles.panelHeader}>
          <div>
            <span>04 — COMMUNICATION</span>
            <h3>Popup performance.</h3>
            <p>
              Monitor engagement with your announcements.
            </p>
          </div>
        </div>

        <div className={styles.popupStats}>

          <div>
            <span>IMPRESSIONS</span>
            <strong>
              {formatNumber.format(analytics.popupViews)}
            </strong>
          </div>

          <div>
            <span>CTA CLICKS</span>
            <strong>
              {formatNumber.format(analytics.popupClicks)}
            </strong>
          </div>

          <div>
            <span>DISMISSALS</span>
            <strong>
              {formatNumber.format(analytics.popupCloses)}
            </strong>
          </div>

          <div>
            <span>CLICK RATE</span>
            <strong>
              {analytics.clickRate === null
                ? "—"
                : `${analytics.clickRate.toFixed(1)}%`}
            </strong>
          </div>

        </div>

      </article>

      <div className={styles.disclaimer}>
        BSN ANALYTICS / V.01 — COOKIE-FREE EVENT
        MEASUREMENT
      </div>

    </div>
  );
}