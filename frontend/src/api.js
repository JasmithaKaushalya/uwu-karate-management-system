export async function request(path, method = 'GET', data) {
  const response = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: method === 'GET' ? undefined : JSON.stringify(data || {})
  })
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Check that the backend is running and try again.')
  }
  const result = await response.json()
  if (!response.ok) throw new Error(result.message)
  return result
}
