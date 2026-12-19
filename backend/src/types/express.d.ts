declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        userName: string;
        email: string;
        bio: string;
      };
      auth?: {
        accessTokenId: string;
        tokenFamilyId: string;
      };
    }
  }
}

export {};
