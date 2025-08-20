export type ProductDoc = {
  $id: string;
  name: string;
  price: number;     // IDR
  stock: number;
  description?: string;
  isPublished: boolean;
  imageFileId?: string;
  imageUrl?: string; // computed preview url
};
