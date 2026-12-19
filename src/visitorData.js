
export function saveVisitor(visitor) {
  const visitors = JSON.parse(
    localStorage.getItem("gymVisitors") || "[]"
  );

  const newVisitor = {
    id: Date.now(),
    ...visitor,
    gymId: String(visitor.gymId),
    date: new Date().toLocaleString()
  };

  visitors.push(newVisitor);

  localStorage.setItem(
    "gymVisitors",
    JSON.stringify(visitors)
  );
}

export function getVisitors(gymId) {
  const visitors = JSON.parse(
    localStorage.getItem("gymVisitors") || "[]"
  );

  return visitors.filter(
    visitor =>
      String(visitor.gymId) === String(gymId)
  );
}
