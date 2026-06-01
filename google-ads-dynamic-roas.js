/**
 * Google Ads Script — Ajustement dynamique du ROAS cible
 *
 * Fonctionnement :
 *  1. Collecte les données de performance sur 3 fenêtres glissantes (7j, 14j, 30j)
 *  2. Calcule le ROAS réel pondéré (plus de poids aux données récentes)
 *  3. Compare le ROAS réel au ROAS cible actuel
 *  4. Ajuste le ROAS cible progressivement dans les limites définies
 *  5. Envoie un rapport email récapitulatif
 *
 * Prérequis :
 *  - Campagnes en stratégie d'enchères "ROAS cible" (portfolio ou standard)
 *  - Données de conversion configurées dans le compte
 *
 * Installation :
 *  Google Ads > Outils > Scripts > + Nouveau script
 *  Coller ce code, configurer CONFIG, planifier (ex. toutes les 24h)
 */

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURATION — à adapter à votre compte
// ─────────────────────────────────────────────────────────────────────────────
var CONFIG = {
  // Adresse(s) email pour le rapport (séparées par des virgules)
  EMAIL_RECIPIENTS: 'votre@email.com',

  // Étiquette à appliquer aux campagnes à inclure (laisser vide = toutes les campagnes éligibles)
  CAMPAIGN_LABEL: '',

  // Fenêtres de données (jours) et leurs poids respectifs pour la moyenne pondérée
  WINDOWS: [
    { days: 7,  weight: 0.5 },
    { days: 14, weight: 0.3 },
    { days: 30, weight: 0.2 },
  ],

  // Dépense minimale (dans la devise du compte) pour qu'une campagne soit traitée
  MIN_SPEND: 100,

  // Nombre minimal de conversions sur 30 jours pour agir (évite les décisions sur trop peu de données)
  MIN_CONVERSIONS: 5,

  // Amplitude maximale d'ajustement par exécution (±X %)
  MAX_ADJUSTMENT_PCT: 15,

  // Facteur de lissage : fraction de l'écart réel appliquée à chaque itération (0-1)
  // Ex. 0.4 → on corrige 40 % de l'écart constaté (évite les oscillations)
  SMOOTHING_FACTOR: 0.4,

  // Garde-fous absolus sur le ROAS cible (exprimés en ratio, ex. 2.0 = 200 %)
  GLOBAL_MIN_ROAS: 1.5,
  GLOBAL_MAX_ROAS: 20.0,

  // Seuil de déclenchement : l'écart entre ROAS réel et cible doit dépasser X %
  // avant qu'un ajustement soit effectué (filtre le bruit)
  TRIGGER_THRESHOLD_PCT: 5,

  // Mode simulation : true = calcule mais n'applique pas les changements
  DRY_RUN: false,
};

// ─────────────────────────────────────────────────────────────────────────────
// POINT D'ENTRÉE
// ─────────────────────────────────────────────────────────────────────────────
function main() {
  Logger.log('=== Démarrage du script ROAS dynamique ===');
  Logger.log('Mode : ' + (CONFIG.DRY_RUN ? 'SIMULATION (DRY RUN)' : 'PRODUCTION'));

  var report = {
    date: Utilities.formatDate(new Date(), AdsApp.currentAccount().getTimeZone(), 'yyyy-MM-dd HH:mm'),
    accountName: AdsApp.currentAccount().getName(),
    accountId: AdsApp.currentAccount().getCustomerId(),
    dryRun: CONFIG.DRY_RUN,
    campaigns: [],
    summary: { processed: 0, adjusted: 0, skipped: 0, errors: 0 },
  };

  var campaigns = getCampaigns();
  Logger.log('Campagnes éligibles trouvées : ' + campaigns.length);

  campaigns.forEach(function(campaign) {
    try {
      var result = processCampaign(campaign);
      report.campaigns.push(result);
      if (result.status === 'ADJUSTED') report.summary.adjusted++;
      else if (result.status === 'SKIPPED') report.summary.skipped++;
      report.summary.processed++;
    } catch (e) {
      Logger.log('ERREUR campagne "' + campaign.getName() + '" : ' + e.message);
      report.campaigns.push({
        name: campaign.getName(),
        status: 'ERROR',
        error: e.message,
      });
      report.summary.errors++;
    }
  });

  sendEmailReport(report);
  Logger.log('=== Script terminé — ' + JSON.stringify(report.summary) + ' ===');
}

// ─────────────────────────────────────────────────────────────────────────────
// RÉCUPÉRATION DES CAMPAGNES ÉLIGIBLES
// ─────────────────────────────────────────────────────────────────────────────
function getCampaigns() {
  var selector = AdsApp.campaigns()
    .withCondition("Status = ENABLED")
    .withCondition("BiddingStrategyType = TARGET_ROAS");

  if (CONFIG.CAMPAIGN_LABEL) {
    selector = selector.withCondition("LabelNames CONTAINS '" + CONFIG.CAMPAIGN_LABEL + "'");
  }

  var campaigns = [];
  var iter = selector.get();
  while (iter.hasNext()) {
    campaigns.push(iter.next());
  }
  return campaigns;
}

// ─────────────────────────────────────────────────────────────────────────────
// TRAITEMENT D'UNE CAMPAGNE
// ─────────────────────────────────────────────────────────────────────────────
function processCampaign(campaign) {
  var name = campaign.getName();
  Logger.log('\n--- Campagne : ' + name + ' ---');

  // Récupère le ROAS cible actuel (Google Ads le stocke en micro, ex. 300 = 300%)
  var biddingConfig = campaign.bidding();
  var currentTargetRoasPct = biddingConfig.getTargetRoas();  // ex. 3.0 pour 300%

  if (!currentTargetRoasPct || currentTargetRoasPct <= 0) {
    Logger.log('  → Aucun ROAS cible défini, ignorée.');
    return { name: name, status: 'SKIPPED', reason: 'Pas de ROAS cible défini' };
  }

  Logger.log('  ROAS cible actuel : ' + formatPct(currentTargetRoasPct));

  // Collecte les métriques sur chaque fenêtre
  var windowStats = CONFIG.WINDOWS.map(function(w) {
    return getWindowStats(campaign, w.days);
  });

  // Vérifie le volume minimal (fenêtre 30j)
  var stats30 = windowStats[2];
  if (stats30.cost < CONFIG.MIN_SPEND) {
    Logger.log('  → Dépense insuffisante (' + stats30.cost.toFixed(2) + '), ignorée.');
    return { name: name, status: 'SKIPPED', reason: 'Dépense insuffisante' };
  }
  if (stats30.conversions < CONFIG.MIN_CONVERSIONS) {
    Logger.log('  → Conversions insuffisantes (' + stats30.conversions + '), ignorée.');
    return { name: name, status: 'SKIPPED', reason: 'Conversions insuffisantes' };
  }

  // Calcule le ROAS réel pondéré
  var weightedRoas = computeWeightedRoas(windowStats);
  Logger.log('  ROAS réel pondéré  : ' + formatPct(weightedRoas));

  // Décide de l'ajustement
  var decision = computeAdjustment(currentTargetRoasPct, weightedRoas);
  Logger.log('  Écart              : ' + decision.gapPct.toFixed(1) + ' %');
  Logger.log('  Nouveau ROAS cible : ' + formatPct(decision.newTarget));
  Logger.log('  Action             : ' + decision.action);

  if (decision.action === 'ADJUST' && !CONFIG.DRY_RUN) {
    biddingConfig.setTargetRoas(decision.newTarget);
  }

  return {
    name: name,
    status: decision.action === 'ADJUST' ? 'ADJUSTED' : 'SKIPPED',
    reason: decision.reason,
    currentTarget: currentTargetRoasPct,
    realRoas: weightedRoas,
    newTarget: decision.newTarget,
    gapPct: decision.gapPct,
    windowStats: windowStats,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MÉTRIQUES PAR FENÊTRE
// ─────────────────────────────────────────────────────────────────────────────
function getWindowStats(campaign, days) {
  var dateRange = buildDateRange(days);
  var stats = campaign.getStatsFor(dateRange.start, dateRange.end);
  var cost = stats.getCost();
  var convValue = stats.getConversionValue();
  var conversions = stats.getConversions();
  var roas = cost > 0 ? convValue / cost : 0;

  Logger.log('  [' + days + 'j] cost=' + cost.toFixed(2) + ' convValue=' + convValue.toFixed(2)
    + ' conv=' + conversions.toFixed(1) + ' roas=' + formatPct(roas));

  return { days: days, cost: cost, convValue: convValue, conversions: conversions, roas: roas };
}

function buildDateRange(days) {
  var tz = AdsApp.currentAccount().getTimeZone();
  var end = new Date();
  var start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
  return {
    start: Utilities.formatDate(start, tz, 'yyyyMMdd'),
    end:   Utilities.formatDate(end,   tz, 'yyyyMMdd'),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// ROAS PONDÉRÉ
// ─────────────────────────────────────────────────────────────────────────────
function computeWeightedRoas(windowStats) {
  var totalWeight = 0;
  var weightedSum = 0;
  CONFIG.WINDOWS.forEach(function(w, i) {
    var stats = windowStats[i];
    if (stats.roas > 0) {
      weightedSum += stats.roas * w.weight;
      totalWeight += w.weight;
    }
  });
  return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// LOGIQUE D'AJUSTEMENT
// ─────────────────────────────────────────────────────────────────────────────
function computeAdjustment(currentTarget, realRoas) {
  if (realRoas <= 0) {
    return { action: 'SKIP', reason: 'ROAS réel nul', newTarget: currentTarget, gapPct: 0 };
  }

  // Écart en % entre le ROAS réel et le cible actuel
  var gapPct = ((realRoas - currentTarget) / currentTarget) * 100;

  // Seuil de déclenchement — filtre le bruit
  if (Math.abs(gapPct) < CONFIG.TRIGGER_THRESHOLD_PCT) {
    return {
      action: 'SKIP',
      reason: 'Écart (' + gapPct.toFixed(1) + '%) sous le seuil de ' + CONFIG.TRIGGER_THRESHOLD_PCT + '%',
      newTarget: currentTarget,
      gapPct: gapPct,
    };
  }

  // Correction lissée : on rapproche la cible du ROAS réel par SMOOTHING_FACTOR
  var rawAdjustment = (realRoas - currentTarget) * CONFIG.SMOOTHING_FACTOR;

  // Plafonnement de l'amplitude max par itération
  var maxDelta = currentTarget * (CONFIG.MAX_ADJUSTMENT_PCT / 100);
  var clampedAdjustment = Math.max(-maxDelta, Math.min(maxDelta, rawAdjustment));

  var newTarget = currentTarget + clampedAdjustment;

  // Garde-fous globaux
  newTarget = Math.max(CONFIG.GLOBAL_MIN_ROAS, Math.min(CONFIG.GLOBAL_MAX_ROAS, newTarget));

  // Arrondi à 2 décimales (Google Ads accepte 2 décimales)
  newTarget = Math.round(newTarget * 100) / 100;

  if (newTarget === currentTarget) {
    return { action: 'SKIP', reason: 'Nouveau cible identique après arrondi', newTarget: newTarget, gapPct: gapPct };
  }

  var direction = newTarget > currentTarget ? '↑ hausse' : '↓ baisse';
  return {
    action: 'ADJUST',
    reason: direction + ' de ' + formatPct(currentTarget) + ' → ' + formatPct(newTarget),
    newTarget: newTarget,
    gapPct: gapPct,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// RAPPORT EMAIL
// ─────────────────────────────────────────────────────────────────────────────
function sendEmailReport(report) {
  var subject = '[Google Ads] ROAS dynamique — '
    + report.accountName
    + ' — ' + report.date
    + (report.dryRun ? ' [SIMULATION]' : '');

  var body = buildHtmlReport(report);

  MailApp.sendEmail({
    to: CONFIG.EMAIL_RECIPIENTS,
    subject: subject,
    htmlBody: body,
  });

  Logger.log('Rapport envoyé à : ' + CONFIG.EMAIL_RECIPIENTS);
}

function buildHtmlReport(report) {
  var rows = report.campaigns.map(function(c) {
    if (c.status === 'ERROR') {
      return '<tr style="background:#fee2e2">'
        + '<td>' + c.name + '</td>'
        + '<td colspan="5" style="color:red">ERREUR : ' + c.error + '</td>'
        + '</tr>';
    }
    var bg = c.status === 'ADJUSTED' ? '#dcfce7' : '#f9fafb';
    var arrow = c.status === 'ADJUSTED'
      ? (c.newTarget > c.currentTarget ? '&#8593;' : '&#8595;')
      : '—';
    return '<tr style="background:' + bg + '">'
      + '<td>' + c.name + '</td>'
      + '<td style="text-align:center">' + (c.status === 'ADJUSTED' ? '<b>' + c.status + '</b>' : c.status) + '</td>'
      + '<td style="text-align:right">' + (c.currentTarget ? formatPct(c.currentTarget) : '—') + '</td>'
      + '<td style="text-align:right">' + (c.realRoas ? formatPct(c.realRoas) : '—') + '</td>'
      + '<td style="text-align:right">' + (c.newTarget && c.status === 'ADJUSTED' ? formatPct(c.newTarget) : '—') + '</td>'
      + '<td style="text-align:center">' + arrow + ' ' + (c.gapPct ? c.gapPct.toFixed(1) + '%' : '') + '</td>'
      + '</tr>';
  }).join('');

  return '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;color:#1f2937">'
    + '<h2 style="color:#1d4ed8">Rapport ROAS dynamique' + (report.dryRun ? ' <span style="color:#f59e0b">[SIMULATION]</span>' : '') + '</h2>'
    + '<p><b>Compte :</b> ' + report.accountName + ' (' + report.accountId + ')<br>'
    + '<b>Date :</b> ' + report.date + '</p>'
    + '<table style="border-collapse:collapse;width:100%;font-size:13px">'
    + '<thead><tr style="background:#1d4ed8;color:#fff">'
    + '<th style="padding:8px;text-align:left">Campagne</th>'
    + '<th style="padding:8px">Statut</th>'
    + '<th style="padding:8px;text-align:right">ROAS cible actuel</th>'
    + '<th style="padding:8px;text-align:right">ROAS réel (pondéré)</th>'
    + '<th style="padding:8px;text-align:right">Nouveau ROAS cible</th>'
    + '<th style="padding:8px;text-align:center">Variation</th>'
    + '</tr></thead>'
    + '<tbody>' + rows + '</tbody>'
    + '</table>'
    + '<br><p style="font-size:12px;color:#6b7280">'
    + 'Résumé : ' + report.summary.processed + ' traitées, '
    + report.summary.adjusted + ' ajustées, '
    + report.summary.skipped + ' ignorées, '
    + report.summary.errors + ' erreurs.'
    + '<br>Fenêtres : 7j (50%) + 14j (30%) + 30j (20%) — Lissage : ' + (CONFIG.SMOOTHING_FACTOR * 100) + '%'
    + ' — Amplitude max : ±' + CONFIG.MAX_ADJUSTMENT_PCT + '%'
    + ' — Seuil déclenchement : ' + CONFIG.TRIGGER_THRESHOLD_PCT + '%'
    + '</p></body></html>';
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILITAIRES
// ─────────────────────────────────────────────────────────────────────────────
function formatPct(ratio) {
  return (ratio * 100).toFixed(0) + '%';
}
