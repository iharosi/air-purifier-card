/*
 * Air Purifier Card - a Lovelace card for Home Assistant
 * Copyright (C) 2026 Air Purifier Card contributors
 *
 * This program is free software: you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 3 as published by
 * the Free Software Foundation. It is distributed WITHOUT ANY WARRANTY; see
 * the GNU General Public License in LICENSE for details.
 *
 * SPDX-License-Identifier: GPL-3.0-only
 */

import { LitElement, html, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { ANIMATION_LABELS, ANIMATION_NAMES, EDITOR_NAME, ORIENTATION_LABELS } from "./const";
import type { AirPurifierCardConfig, HomeAssistant } from "./types";
import { fireEvent } from "./utils";

interface HaFormSchema {
  name: string;
  type?: string;
  required?: boolean;
  selector?: Record<string, unknown>;
  schema?: HaFormSchema[];
}

const SCHEMA: HaFormSchema[] = [
  { name: "name", selector: { text: {} } },
  { name: "fan", required: true, selector: { entity: { domain: "fan" } } },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "rpm", selector: { entity: { domain: "sensor" } } },
      { name: "pm25", selector: { entity: { domain: "sensor" } } },
    ],
  },
  {
    name: "orientation",
    selector: {
      select: {
        mode: "dropdown",
        options: Object.entries(ORIENTATION_LABELS).map(([value, label]) => ({
          value,
          label,
        })),
      },
    },
  },
  {
    name: "animation",
    selector: {
      select: {
        mode: "dropdown",
        options: ANIMATION_NAMES.map((value) => ({
          value,
          label: ANIMATION_LABELS[value],
        })),
      },
    },
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "show_presets", selector: { boolean: {} } },
      {
        name: "preset_align",
        selector: {
          select: {
            mode: "dropdown",
            options: [
              { value: "left", label: "Left" },
              { value: "center", label: "Center" },
              { value: "right", label: "Right" },
            ],
          },
        },
      },
    ],
  },
];

const LABELS: Record<string, string> = {
  name: "Name",
  fan: "Fan entity (required)",
  rpm: "Fan speed sensor (RPM)",
  pm25: "Air quality sensor (PM2.5)",
  orientation: "Orientation",
  animation: "Animation",
  show_presets: "Show speed presets",
  preset_align: "Preset alignment",
};

@customElement(EDITOR_NAME)
export class AirPurifierCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: Partial<AirPurifierCardConfig>;

  public setConfig(config: Partial<AirPurifierCardConfig>): void {
    this._config = config;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hass || !this._config) return nothing;

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${{ orientation: "horizontal", ...this._config }}
        .schema=${SCHEMA}
        .computeLabel=${(schema: HaFormSchema) => LABELS[schema.name] ?? schema.name}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent<{ value: AirPurifierCardConfig }>): void {
    ev.stopPropagation();
    const config: Partial<AirPurifierCardConfig> = { ...ev.detail.value };
    // Horizontal is the default, so keep it out of the YAML.
    if (!config.orientation || config.orientation === "horizontal") {
      delete config.orientation;
    }
    fireEvent(this, "config-changed", { config });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "air-purifier-card-editor": AirPurifierCardEditor;
  }
}
