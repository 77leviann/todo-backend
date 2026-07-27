export function mapUser(record, { includeBadge = true } = {}) {
  const user = {
    id: Number(record.id),
    name: record.name,
    email: record.email,
    npm: record.npm,
  };

  if (includeBadge) {
    user.badge = record.user_badge ?? record.profile_badge ?? 'Starter';
  }

  return user;
}

export function mapProfile(record) {
  return {
    name: record.name,
    campus: record.campus ?? 'Kampus Demo',
    status: record.status ?? 'active',
    badge: record.profile_badge ?? record.user_badge ?? 'Starter',
    points: Number(record.points ?? 0),
    idr_equivalent: Number(record.idr_equivalent ?? 0),
    tier: record.tier ?? 'Bronze',
    co2_saved_kg: Number(record.co2_saved_kg ?? 0),
    total_waste_kg: Number(record.total_waste_kg ?? 0),
    deposit_count: Number(record.deposit_count ?? 0),
  };
}

export function mapTodo(record) {
  return {
    id: Number(record.id),
    title: record.title,

    // Existing clients can check `isCompleted == 1`.
    // Returning 1/0 keeps the response compatible with that contract.
    isCompleted: record.is_completed ? 1 : 0,
    priority: Number(record.priority),
  };
}
