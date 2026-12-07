import { useState } from 'react';
import { ImageOff, RefreshCw, ZoomIn } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

interface QuestionImageProps {
  src: string;
  alt: string;
}

export function QuestionImage({ src, alt }: QuestionImageProps) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const imgSrc = retryTick > 0 ? `${src}${src.includes('?') ? '&' : '?'}r=${retryTick}` : src;

  return (
    <>
      <figure className="question-figure">
        {failed ? (
          <div className="question-figure-error">
            <ImageOff size={18} aria-hidden="true" />
            <span>附圖載入失敗（請檢查網路連線）</span>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => {
                setFailed(false);
                setRetryTick((t) => t + 1);
              }}
            >
              <RefreshCw size={13} aria-hidden="true" />
              重新載入圖片
            </button>
            <a href={src} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
              開新分頁檢視原圖
            </a>
          </div>
        ) : (
          <>
            <img
              src={imgSrc}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="question-figure-img"
              onClick={() => setZoomOpen(true)}
              onError={() => setFailed(true)}
            />
            <figcaption className="question-figure-caption">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setZoomOpen(true)}
              >
                <ZoomIn size={14} aria-hidden="true" />
                點擊放大檢視附圖
              </button>
            </figcaption>
          </>
        )}
      </figure>

      <ModalDialog
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={alt}
        maxWidth="920px"
        footer={
          <a href={src} target="_blank" rel="noopener noreferrer" className="btn btn--outline btn--sm">
            於新分頁開啟原始大圖
          </a>
        }
      >
        <div style={{ background: '#ffffff', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
          <img
            src={imgSrc}
            alt={alt}
            style={{ maxWidth: '100%', maxHeight: '72vh', objectFit: 'contain', display: 'inline-block' }}
          />
        </div>
      </ModalDialog>
    </>
  );
}
