import { apiRequest } from './api';

export interface Dish {
  id: string;
  restaurant_id: string;
  name: string;
  category: string;
  is_active: boolean;
}

export async function fetchDishes(token: string): Promise<Dish[]> {
  const res = await apiRequest<Dish[]>('/api/v1/dishes', {}, token);
  return res.data ?? [];
}

export async function createDish(
  token: string,
  payload: { name: string; category: string; is_active: boolean },
): Promise<Dish> {
  const res = await apiRequest<Dish>(
    '/api/v1/dishes',
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
  if (!res.data) throw new Error('Unable to create dish.');
  return res.data;
}

export async function updateDish(
  token: string,
  dishId: string,
  payload: { name?: string; category?: string; is_active?: boolean },
): Promise<Dish> {
  const res = await apiRequest<Dish>(
    `/api/v1/dishes/${dishId}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
    token,
  );
  if (!res.data) throw new Error('Unable to update dish.');
  return res.data;
}

export async function deleteDish(token: string, dishId: string): Promise<void> {
  await apiRequest(`/api/v1/dishes/${dishId}`, { method: 'DELETE' }, token);
}
