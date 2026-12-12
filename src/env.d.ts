declare namespace App {
  interface Locals {
    /** Danh sách sự cố của bài đang render, để <HongODau /> trong MDX đọc được */
    suCo?: import('./lib/du-an').SuCo[];
  }
}
