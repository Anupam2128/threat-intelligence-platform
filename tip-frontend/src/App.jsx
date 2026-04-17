import { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function App() {
  const [indicators, setIndicators] = useState([]);
  const [type, setType] = useState("");
  const [value, setValue] = useState("");
  const [selectedEvidence, setSelectedEvidence] = useState([]);
  const [selectedIndicator, setSelectedIndicator] = useState("");
  const [timeline, setTimeline] = useState([]);

  const fetchIndicators = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/indicators");

      const indicatorsWithScores = await Promise.all(
        res.data.map(async (indicator) => {
          const scoreRes = await axios.get(
            `http://127.0.0.1:8000/score/${indicator.value}`
          );

          return {
            ...indicator,
            score: scoreRes.data.score,
          };
        })
      );

      setIndicators(indicatorsWithScores);
    } catch (err) {
      console.error(err);
    }
  };

  const addIndicator = async () => {
    if (!type || !value) return;

    await axios.post("http://127.0.0.1:8000/indicator", null, {
      params: { type, value },
    });

    setType("");
    setValue("");
    fetchIndicators();
  };

  const fetchEvidence = async (indicatorValue) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/evidence/${indicatorValue}`
      );

      setSelectedEvidence(res.data);
      setSelectedIndicator(indicatorValue);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTimeline = async (indicatorValue) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/timeline/${indicatorValue}`
      );

      const formattedTimeline = res.data.map((item, index) => ({
        label: `Snapshot ${index + 1}`,
        score: Number(item.score),
      }));

      setTimeline(formattedTimeline);
    } catch (err) {
      console.error(err);
    }
  };
  const getRiskLevel = (score) => {
    if (score <= 30) return "Low";
    if (score <= 70) return "Medium";
    return "High";
  };

  useEffect(() => {
    fetchIndicators();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Threat Intelligence Dashboard</h1>

      <div style={{ marginBottom: "20px" }}>
        <input
          placeholder="Type (ip/domain/hash)"
          value={type}
          onChange={(e) => setType(e.target.value)}
        />

        <input
          placeholder="Value"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          style={{ marginLeft: "10px" }}
        />

        <button onClick={addIndicator} style={{ marginLeft: "10px" }}>
          Add Indicator
        </button>
      </div>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Type</th>
            <th>Value</th>
            <th>Risk Score</th>
            <th>Risk Level</th>
          </tr>
        </thead>

        <tbody>
          {indicators.map((indicator) => (
            <tr
              key={indicator.id}
              onClick={() => {
                fetchEvidence(indicator.value);
                fetchTimeline(indicator.value);
              }}
              style={{ cursor: "pointer" }}
            >
              <td>{indicator.type}</td>
              <td>{indicator.value}</td>
              <td>{indicator.score}</td>
              <td>{getRiskLevel(indicator.score)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedIndicator && (
        <div style={{ marginTop: "30px" }}>
          <h2>Evidence for {selectedIndicator}</h2>

          <table border="1" cellPadding="10">
            <thead>
              <tr>
                <th>Confidence Delta</th>
                <th>Raw Data</th>
              </tr>
            </thead>

            <tbody>
              {selectedEvidence.map((ev) => (
                <tr key={ev.id}>
                  <td>{ev.confidence_delta}</td>
                  <td>{JSON.stringify(ev.raw_data)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {timeline.length > 0 && (
        <div
          style={{
            marginTop: "30px",
            backgroundColor: "#111827",
            padding: "20px",
            borderRadius: "10px",
            width: "700px",
          }}
        >
          <h2>Confidence Timeline</h2>

          <LineChart width={650} height={300} data={timeline}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="#ffffff" />
            <YAxis domain={[0, 100]} stroke="#ffffff" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#00ff99"
              strokeWidth={3}
              dot={{ r: 5 }}
            />
          </LineChart>
        </div>
      )}
    </div>
  );
}

export default App;