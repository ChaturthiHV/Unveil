const AuditLog = require('../models/AuditLog');

async function recordAuditLog({ actorId, action, targetType, targetId, details = '' }) {
  if (!actorId) return null;
  return AuditLog.create({
    actorId,
    action,
    targetType,
    targetId: String(targetId),
    details,
  });
}

module.exports = { recordAuditLog };
