
async function loadCPIData() {
    const status = document.getElementById("status");
    const latestValue = document.getElementById("latest-value");
    const latestPeriod = document.getElementById("latest-period");

    try {
        status.textContent = "Loading CPI data...";

        const response = await fetch("uk_cpi.csv");

        if (!response.ok) {
            throw new Error("Could not load the CPI data file.");
        }

        const csvText = await response.text();

        const rows = csvText.trim().split(/\r?\n/);
        const observations = rows.slice(1).map((row) => {
            const [period, value] = row.split(",");

            return {
                period: period.trim(),
                value: Number(value)
            };
        }).filter((item) =>
            item.period && Number.isFinite(item.value)
        );

        if (observations.length === 0) {
            throw new Error("No valid CPI observations were found.");
        }

        const latest = observations[observations.length - 1];

        latestValue.textContent = `${latest.value.toFixed(1)}%`;
        latestPeriod.textContent = `Latest available: ${latest.period}`;

        const labels = observations.map((item) => {
            const [year, month] = item.period.split(" ");
            return `${month} ${year}`;
        });

        const values = observations.map((item) => item.value);

        const context = document
            .getElementById("cpi-chart")
            .getContext("2d");

        new Chart(context, {
            type: "line",
            data: {
                labels,
                datasets: [{
                    label: "Annual CPI inflation",
                    data: values,
                    borderColor: "#315da8",
                    backgroundColor: "rgba(49, 93, 168, 0.10)",
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 4,
                    fill: true,
                    tension: 0.2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: "index"
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: (item) => `${item.parsed.y.toFixed(1)}%`
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            maxTicksLimit: 12,
                            maxRotation: 0
                        },
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: "Annual inflation (%)"
                        },
                        ticks: {
                            callback: (value) => `${value}%`
                        }
                    }
                }
            }
        });

        status.textContent =
            `Showing ${observations.length} monthly observations from the ONS.`;

    } catch (error) {
        console.error(error);
        status.textContent =
            "Could not load CPI data. Check that uk_cpi.csv is available.";
    }
}

loadCPIData();
