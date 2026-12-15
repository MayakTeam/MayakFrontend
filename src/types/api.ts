export interface UserResponseSchema {
  id: number;
  username: string;
  role_id: number;
  default_workshop_id: number | null;
  created_at: string;
  last_login_at: string | null;
}

export interface ReportResponseSchema {
  id: number;
  title: string;
  description: string | null;
  author_id: number;
  status_id: number;
  created_at: string;
  last_updated_at: string;
}

export interface ReportCreateSchema {
  title: string;
  description: string | null;
  status_id: number;
}

export interface CommentResponseSchema {
  id: number;
  report_id: number;
  author_id: number;
  text: string;
  created_at: string;
}

export interface CommentCreateSchema {
  text: string;
}

export interface UserTokenSchema {
  access_token: string;
  token_type: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}
