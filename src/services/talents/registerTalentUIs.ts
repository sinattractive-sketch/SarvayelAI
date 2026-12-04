import {talentUIRegistry} from './TalentUIRegistry';
import {RenderHtmlTalentUI} from './RenderHtmlTalentUI';

let registered = false;

export function registerDefaultTalentUIs(): void {
  if (registered) return;
  talentUIRegistry.register(new RenderHtmlTalentUI());
  registered = true;
}

export function resetRegisteredTalentUIsFlag(): void {
  registered = false;
}
