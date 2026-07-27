export function sendSuccess(response, status, message, data) {
  return response.status(status).json({
    success: true,
    message,
    data,
  });
}
