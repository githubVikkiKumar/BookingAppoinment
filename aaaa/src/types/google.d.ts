declare global {
  namespace google {
    namespace accounts {
      namespace oauth2 {
        interface CodeClientConfig {
          client_id: string;
          scope: string;
          callback: (response: CodeResponse) => void;
        }
        interface CodeClient {
          requestCode(): void;
        }
        interface CodeResponse {
          code: string;
          scope: string;
        }
        function initCodeClient(config: CodeClientConfig): CodeClient;
      }
    }
  }
}

export {};
