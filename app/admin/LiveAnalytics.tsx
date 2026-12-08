"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type {
  LiveAnalyticsData,
} from "../../lib/live-analytics";

import styles from "./live.module.css";

// =========================================
// BSN — LIVE ANALYTICS
// =========================================

const REFRESH_INTERVAL = 5000;
const HISTORY_DURATION = 30 * 60 * 1000;

type LiveResponse = LiveAnalyticsData & {
  timestamp: number;
};

type TrafficPoint = {
  timestamp: number;
  visitors: number;
};

const EMPTY_DATA: LiveAnalyticsData = {
  total: 0,
  pages: [],
  devices: [],
};

const formatTime = (timestamp: number) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  }).format(new Date(timestamp));

// =========================================
// PAGE NAMES
// =========================================

function getPageName(pathname: string) {
  const names: Record<string, string> = {
    "/": "Homepage",
    "/automotive": "Automotive",
    "/motion": "Motion",
    "/contact": "Contact",
    "/coming-soon": "Coming Soon",
    "/maintenance": "Maintenance",
    "/other": "Other pages",
  };

  return names[pathname] || pathname;
}

// =========================================
// MAIN COMPONENT
// =========================================

export default function LiveAnalytics() {
  const [data, setData] =
    useState<LiveAnalyticsData>(EMPTY_DATA);

  const [history, setHistory] =
    useState<TrafficPoint[]>([]);

  const [connected, setConnected] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [lastUpdate, setLastUpdate] =
    useState<number | null>(null);

  // =========================================
  // REALTIME REFRESH
  // =========================================

  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    let controller: AbortController | undefined;

    async function refresh() {
      controller = new AbortController();

      try {
        const response = await fetch(
          "/api/analytics/live",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            "Live analytics unavailable"
          );
        }

        const result: LiveResponse =
          await response.json();

        if (!active) return;

        setData(result);
        setConnected(true);
        setLastUpdate(result.timestamp);

        setHistory((previous) => [
          ...previous.filter(
            (point) =>
              point.timestamp >=
              result.timestamp - HISTORY_DURATION
          ),
          {
            timestamp: result.timestamp,
            visitors: result.total,
          },
        ]);

      } catch {
        if (active) {
          setConnected(false);
        }

      } finally {
        if (active) {
          setLoading(false);

          timer = window.setTimeout(
            refresh,
            REFRESH_INTERVAL
          );
        }
      }
    }

    void refresh();

    return () => {
      active = false;
      controller?.abort();

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };

  }, []);

  // =========================================
  // DEVICE STATISTICS
  // =========================================

  const getDeviceTotal = (device: string) =>
    data.devices.find(
      (item) => item.device === device
    )?.total ?? 0;

  const desktop = getDeviceTotal("desktop");
  const mobile = getDeviceTotal("mobile");
  const tablet = getDeviceTotal("tablet");

  const peak = Math.max(
    0,
    ...history.map((point) => point.visitors)
  );

  const showValue = (value: number) =>
    connected ? value : "—";

  return (
    <div className={styles.live}>

      {/* =================================
          LIVE STATUS
      ================================= */}

      <div className={styles.toolbar}>

        <div className={styles.status}>

          <span
            className={
              connected
                ? styles.liveDot
                : styles.offlineDot
            }
          />

          <div>
            <strong>Live monitoring</strong>

            <small>
              {loading
                ? "Connecting to Supabase..."
                : connected
                  ? "Automatically refreshed every 5 seconds"
                  : "Connection unavailable"}
            </small>
          </div>

        </div>

        <span
          className={`${styles.liveLabel} ${
            connected ? styles.online : ""
          }`}
        >
          ● {connected
            ? "LIVE"
            : loading
              ? "CONNECTING"
              : "OFFLINE"}
        </span>

      </div>

      {/* =================================
          MAIN VISITOR COUNTER
      ================================= */}

      <div className={styles.heroGrid}>

        <article className={styles.mainCounter}>

          <span className={styles.label}>
            01 / ACTIVE VISITORS
          </span>

          <strong className={styles.counter}>
            {showValue(data.total)}
          </strong>

          <div className={styles.counterFooter}>

            <span
              className={
                connected
                  ? styles.liveDot
                  : styles.offlineDot
              }
            />

            {connected
              ? "Active website tabs"
              : "Awaiting live connection"}

          </div>

        </article>

        <div className={styles.deviceGrid}>

          {[
            {
              label: "DESKTOP",
              value: desktop,
              description: "Active computers",
            },
            {
              label: "MOBILE",
              value: mobile,
              description: "Active smartphones",
            },
            {
              label: "TABLET",
              value: tablet,
              description: "Active tablets",
            },
            {
              label: "PEAK VISITORS",
              value: peak,
              description: "Observed in last 30 min",
            },
          ].map((item) => (

            <article
              key={item.label}
              className={styles.metric}
            >
              <span>{item.label}</span>

              <strong>
                {showValue(item.value)}
              </strong>

              <small>
                {item.description}
              </small>
            </article>

          ))}

        </div>

      </div>

      {/* =================================
          LIVE TRAFFIC GRAPH
      ================================= */}

      <article className={styles.panel}>

        <div className={styles.panelHeader}>

          <div>
            <span>02 — REALTIME TRAFFIC</span>
            <h3>Live traffic.</h3>
            <p>
              Active visitors over the last 30 minutes.
            </p>
          </div>

          <div className={styles.legend}>
            <span />
            Active visitors
          </div>

        </div>

        <div className={styles.chart}>

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <AreaChart
              data={history}
              margin={{
                top: 20,
                right: 15,
                left: -20,
                bottom: 10,
              }}
            >

              <defs>
                <linearGradient
                  id="bsnLiveGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#86c4a4"
                    stopOpacity={0.3}
                  />

                  <stop
                    offset="100%"
                    stopColor="#86c4a4"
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
                dataKey="timestamp"
                type="number"
                domain={[
                  (min: number) =>
                    Math.min(
                      min,
                      (lastUpdate ?? min) -
                        HISTORY_DURATION
                    ),
                  "dataMax",
                ]}
                tickFormatter={formatTime}
                axisLine={false}
                tickLine={false}
                minTickGap={45}
                tick={{
                  fill: "#777777",
                  fontSize: 10,
                }}
              />

              <YAxis
                allowDecimals={false}
                domain={[0, "auto"]}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#777777",
                  fontSize: 10,
                }}
              />

              <Tooltip
                labelFormatter={(value) =>
                  formatTime(Number(value))
                }
                contentStyle={{
                  background: "#151515",
                  border: "1px solid #333333",
                  color: "#ffffff",
                  fontSize: "11px",
                }}
                itemStyle={{
                  color: "#86c4a4",
                }}
              />

              <Area
                type="linear"
                dataKey="visitors"
                name="Active visitors"
                stroke="#86c4a4"
                strokeWidth={2}
                fill="url(#bsnLiveGradient)"
                isAnimationActive={false}
                dot={{ r: 2 }}
                activeDot={{ r: 5 }}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

        <div className={styles.panelFooter}>

          <span>
            BSN — REALTIME MONITORING
          </span>

          <span>
            {lastUpdate
              ? `LAST UPDATE: ${formatTime(lastUpdate)}`
              : "AWAITING DATA"}
          </span>

        </div>

      </article>

      {/* =================================
          CURRENTLY VIEWING
      ================================= */}

      <article className={styles.panel}>

        <div className={styles.panelHeader}>

          <div>
            <span>03 — LIVE AUDIENCE</span>
            <h3>Currently viewing.</h3>
            <p>
              Pages currently being browsed.
            </p>
          </div>

        </div>

        {!connected ? (

          <div className={styles.empty}>
            Live connection unavailable.
          </div>

        ) : data.pages.length === 0 ? (

          <div className={styles.empty}>
            No active visitors at the moment.
          </div>

        ) : (

          <div className={styles.pageList}>

            {data.pages.map((page) => (

              <div
                key={page.pathname}
                className={styles.pageItem}
              >

                <div className={styles.pageRow}>

                  <span className={styles.pageDot} />

                  <div className={styles.pageName}>

                    <strong>
                      {getPageName(page.pathname)}
                    </strong>

                    <small>
                      {page.pathname}
                    </small>

                  </div>

                  <strong className={styles.pageTotal}>
                    {page.total}
                  </strong>

                </div>

                <div className={styles.progress}>

                  <div
                    style={{
                      width: `${
                        data.total > 0
                          ? page.total /
                            data.total * 100
                          : 0
                      }%`,
                    }}
                  />

                </div>

              </div>

            ))}

          </div>

        )}

      </article>

      <div className={styles.footer}>

        <span>
          BSN LIVE ANALYTICS / V.01
        </span>

        <span>
          REFRESH 5S — PRESENCE TIMEOUT 45S
        </span>

      </div>

    </div>
  );
}