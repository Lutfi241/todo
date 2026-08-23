function nextDueDate(currentDate, recurrence) {
  const d = currentDate ? new Date(currentDate) : new Date();
  switch (recurrence) {
    case "daily":
      d.setDate(d.getDate() + 1);
      break;
    case "weekly":
      d.setDate(d.getDate() + 7);
      break;
    case "monthly":
      d.setMonth(d.getMonth() + 1);
      break;
    case "yearly":
      d.setFullYear(d.getFullYear() + 1);
      break;
    default:
      return currentDate;
  }
  return d.toISOString().slice(0, 10);
}

module.exports = { nextDueDate };
