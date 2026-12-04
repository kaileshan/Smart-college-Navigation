
// Calculate shortest path using Dijkstra Algorithm
export function findShortestPath(graph, startNode, endNode) {
  if (!graph[startNode] || !graph[endNode]) {
    return null;
  }

  const distances = {};
  const previous = {};
  const unvisited = new Set(Object.keys(graph));

  Object.keys(graph).forEach((node) => {
    distances[node] = Infinity;
    previous[node] = null;
  });

  distances[startNode] = 0;

  while (unvisited.size > 0) {
    let currentNode = null;
    let shortestDistance = Infinity;

    for (const node of unvisited) {
      if (distances[node] < shortestDistance) {
        shortestDistance = distances[node];
        currentNode = node;
      }
    }

    if (currentNode === null) break;

    if (currentNode === endNode) break;

    unvisited.delete(currentNode);

    for (const neighbor in graph[currentNode]) {
      if (!unvisited.has(neighbor)) continue;

      const newDistance =
        distances[currentNode] + graph[currentNode][neighbor];

      if (newDistance < distances[neighbor]) {
        distances[neighbor] = newDistance;
        previous[neighbor] = currentNode;
      }
    }
  }

  if (distances[endNode] === Infinity) {
    return null;
  }

  const path = [];
  let current = endNode;

  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return {
    path,
    distance: distances[endNode],
  };
}

// Calculate straight-line distance between two points
export function calculateDistance(pointA, pointB) {
  const dx = pointB.x - pointA.x;
  const dy = pointB.y - pointA.y;

  return Math.sqrt(dx * dx + dy * dy);
}

// Get the exact map position of each navigation node
export function getNavigationNodePoint(
  node,
  rooms,
  mapWidth = 1000,
  mapHeight = 700
) {
  const corridorPoint = {
    x: mapWidth / 2,
    y: mapHeight - 120,
  };

  const entrancePoint = {
    x: mapWidth / 2,
    y: mapHeight - 70,
  };

  if (node === "entrance") {
    return entrancePoint;
  }

  if (node === "corridor") {
    return corridorPoint;
  }

  if (node.startsWith("room_")) {
    const roomId = node.replace("room_", "");

    const item = rooms.find(
      (entry) =>
        String(entry.room?._id || entry.room) === roomId
    );

    if (!item) return null;

    return {
      x: item.x + item.width / 2,
      y: item.y + item.height,
    };
  }

  return null;
}

// Create navigation graph from saved room positions
export function createNavigationGraph(
  rooms,
  mapWidth = 1000,
  mapHeight = 700
) {
  const graph = {
    entrance: {},
    corridor: {},
  };

  const entrancePoint = getNavigationNodePoint(
    "entrance",
    rooms,
    mapWidth,
    mapHeight
  );

  const corridorPoint = getNavigationNodePoint(
    "corridor",
    rooms,
    mapWidth,
    mapHeight
  );

  const entranceDistance = calculateDistance(
    entrancePoint,
    corridorPoint
  );

  graph.entrance.corridor = entranceDistance;
  graph.corridor.entrance = entranceDistance;

  rooms.forEach((item) => {
    const roomId = String(item.room?._id || item.room);

    if (!roomId || roomId === "undefined") return;

    const roomNode = `room_${roomId}`;

    const roomPoint = getNavigationNodePoint(
      roomNode,
      rooms,
      mapWidth,
      mapHeight
    );

    if (!roomPoint) return;

    const distance = calculateDistance(
      corridorPoint,
      roomPoint
    );

    graph.corridor[roomNode] = distance;

    graph[roomNode] = {
      corridor: distance,
    };
  });

  return graph;
}
