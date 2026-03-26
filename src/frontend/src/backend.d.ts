import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface OrderItem {
    productId: bigint;
    quantity: bigint;
    unitPrice: number;
}
export interface Order {
    id: bigint;
    customerName: string;
    status: string;
    total: number;
    createdAt: bigint;
    customerAddress: string;
    items: Array<OrderItem>;
    customerEmail: string;
}
export interface UserProfile {
    name: string;
}
export interface Product {
    id: bigint;
    name: string;
    createdAt: bigint;
    description: string;
    stock: bigint;
    category: string;
    price: number;
    images: Array<ExternalBlob>;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProduct(name: string, description: string, price: number, images: Array<ExternalBlob>, category: string, stock: bigint): Promise<Product>;
    deleteProduct(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOrder(id: bigint): Promise<Order>;
    getProduct(id: bigint): Promise<Product>;
    getUserProducts(): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listCategories(): Promise<Array<string>>;
    listOrders(): Promise<Array<Order>>;
    listProducts(category: string | null): Promise<Array<Product>>;
    placeOrder(items: Array<OrderItem>, customerName: string, customerEmail: string, customerAddress: string): Promise<Order>;
    removeProductImage(productId: bigint, blobId: string): Promise<Product>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateOrderStatus(id: bigint, status: string): Promise<Order>;
    updateProduct(id: bigint, name: string, description: string, price: number, images: Array<ExternalBlob>, category: string, stock: bigint): Promise<Product>;
}
