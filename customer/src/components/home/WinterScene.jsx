import { ReindeerGraphic, SnowmanGraphic, StockingGraphic } from '../winter/FestiveSVGs.jsx';
import JingleBellBadge from '../winter/JingleBellBadge.jsx';

const WinterScene = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden sm:h-36"
  >
    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#12372a]/[0.7] to-transparent" />
    <div className="relative mx-auto flex h-full max-w-4xl items-end justify-around px-6 pb-2">
      <SnowmanGraphic className="h-16 w-14 opacity-90 sm:h-20 sm:w-16" />
      <StockingGraphic className="hidden h-14 w-12 opacity-85 sm:block" />
      <div className="pointer-events-auto">
        <JingleBellBadge size="sm" />
      </div>
      <ReindeerGraphic className="h-16 w-14 opacity-90 sm:h-20 sm:w-16" />
    </div>
  </div>
);

export default WinterScene;
