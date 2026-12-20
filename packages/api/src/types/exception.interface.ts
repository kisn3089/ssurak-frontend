export interface Exception {
  status: number;
  error: string;
  /** 사용자에게 그대로 보여줄 한국어 한 문장 */
  message: string;
  code?: string;
  path: string;
  timestamp: string;
  details?: unknown;
}
