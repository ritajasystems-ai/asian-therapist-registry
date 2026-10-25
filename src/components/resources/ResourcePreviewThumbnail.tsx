"use client";

import ResourceWorksheetPreview from "@/components/resources/ResourceWorksheetPreview";
import { useResourcePreview } from "@/components/resources/ResourcePreviewProvider";

type Props = {
  title: string;
  categoryLabel: string;
  pageCount: number;
  seed: string;
  canDownload: boolean;
};

export default function ResourcePreviewThumbnail(props: Props) {
  const { openPreview } = useResourcePreview();
  return (
    <ResourceWorksheetPreview
      {...props}
      variant="detail"
      onClick={props.canDownload ? undefined : openPreview}
    />
  );
}
