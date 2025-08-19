declare global {
  namespace App {
    interface Locals {
      admin?: { email: string; role: string };
    }
  }
}
export {};
