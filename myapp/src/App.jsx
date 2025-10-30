import React, { useState, useEffect, useRef } from "react";
import ReactFlow, { Background, Controls, MiniMap } from "reactflow";
import "reactflow/dist/style.css";
import "./App.css";

function App() {
  const [jsonText, setJsonText] = useState("");
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [error, setError] = useState("");
  const [searchPath, setSearchPath] = useState("");
  const [message, setMessage] = useState("");
  const [highlightedId, setHighlightedId] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const reactFlowInstance = useRef(null);

  // Generate nodes and edges recursively
  const generateTree = (data, parentId = null, level = 0, x = 0, y = 0, path = "$") => {
    const newNodes = [];
    const newEdges = [];
    let index = 0;

    for (let key in data) {
      const id = `${path}.${key}`;
      const value = data[key];
      const nodeType = typeof value;

      let color = "#007bff"; // default
      if (Array.isArray(value)) color = "#28a745";
      else if (nodeType === "object" && value !== null) color = "#6f42c1";
      else color = "#fd7e14";

      newNodes.push({
        id,
        data: { label: `${key}: ${nodeType === "object" ? "" : JSON.stringify(value)}`, path: id },
        position: { x: x + index * 150, y: y + 120 },
        style: {
          background: color,
          color: "white",
          padding: 10,
          borderRadius: 6,
          fontSize: 12,
          minWidth: 80,
          textAlign: "center",
          boxShadow: id === highlightedId ? "0 0 0 4px rgba(255, 255, 0, 0.8)" : "none"
        },
      });

      if (parentId)
        newEdges.push({
          id: `${parentId}-${id}`,
          source: parentId,
          target: id,
        });

      if (typeof value === "object" && value !== null) {
        const { nodes: childNodes, edges: childEdges } = generateTree(
          value,
          id,
          level + 1,
          x + index * 150,
          y + 120,
          id
        );
        newNodes.push(...childNodes);
        newEdges.push(...childEdges);
      }
      index++;
    }

    return { nodes: newNodes, edges: newEdges };
  };

  const handleVisualize = () => {
    try {
      const parsed = JSON.parse(jsonText);
      const { nodes, edges } = generateTree(parsed);
      setNodes(nodes);
      setEdges(edges);
      setError("");
      setMessage("");
      setHighlightedId(null);
    } catch (err) {
      setError("❌ Invalid JSON format!");
      setNodes([]);
      setEdges([]);
      setHighlightedId(null);
      setMessage("");
    }
  };

  const handleSearchInput = (e) => {
    setSearchPath(e.target.value);
  };

  const handleSearch = () => {
    if (!jsonText) {
      setMessage("No JSON loaded");
      setHighlightedId(null);
      return;
    }
    const foundNode = nodes.find((node) => node.data?.path === searchPath);
    if (foundNode && reactFlowInstance.current) {
      setHighlightedId(foundNode.id);
      setMessage("✅ Match found");

      const x = foundNode.position.x;
      const y = foundNode.position.y;
      const zoom = reactFlowInstance.current.getZoom() || 1;
      reactFlowInstance.current.setCenter(x, y, { zoom: zoom, duration: 800 });
    } else {
      setHighlightedId(null);
      setMessage("❌ No match found");
    }
  };

  const onInit = (rfi) => {
    reactFlowInstance.current = rfi;
  };

  useEffect(() => {
    if (!nodes.length) return;
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        style: {
          ...node.style,
          boxShadow:
            node.id === highlightedId ? "0 0 0 4px rgba(255, 255, 0, 0.8)" : "none",
        },
      }))
    );
  }, [highlightedId]);

  // Handle dark mode class on body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div className="app">
      <h2>JSON Tree Visualizer (React Flow)</h2>
           <div
            role="button"
            tabIndex={0}
            className="dark-toggle"
            onClick={() => setDarkMode(!darkMode)}
            onKeyPress={(e) => {
              if (e.key === "Enter" || e.key === " ") setDarkMode(!darkMode);
            }}
            aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            style={{ marginBottom: 12, cursor: "pointer" }}
          >
                  <h3>Dark/Light</h3>

            {darkMode ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="yellow"
                viewBox="0 0 24 24"
                width="28"
                height="28"
              >
                <circle cx="12" cy="12" r="5" />
                <g stroke="yellow" strokeWidth="2">
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </g>
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                stroke="orange"
                viewBox="0 0 24 24"
                width="28"
                height="28"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" />
              </svg>
            )}
          </div>
      <div className="flex-container">
        <div className="textarea-wrapper">
          <textarea
            placeholder="Paste your JSON here..."
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
          />
          <button onClick={handleVisualize}>Generate Tree</button>
          {error && <p className="error">{error}</p>}
        </div>

        <div className="flow-wrapper">


          <div className="Searchbar">
            <input
              type="text"
              placeholder="Search by JSON path e.g. $.user.address.city"
              value={searchPath}
              onChange={handleSearchInput}
            />
            <button onClick={handleSearch}>Search</button>
          </div>

          <div className="flow-container">
            <ReactFlow nodes={nodes} edges={edges} onInit={onInit} fitView>
              <MiniMap />
              <Controls />
              <Background />
            </ReactFlow>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
