export interface IContentDTO {
    type: "video" | "pdf" | "image" | "link";
    url: string;
    duration?: number;
}

export interface courseDTO {
    title: string;
    description?: string;
    content?: IContentDTO[]; // <-- new field
}
