// server/src/utils/apiResponse.js
export const ok  = (res, data, msg = 'Success', code = 200) =>
  res.status(code).json({ success: true, message: msg, data });

export const err = (res, msg = 'Error', code = 500) =>
  res.status(code).json({ success: false, message: msg });
