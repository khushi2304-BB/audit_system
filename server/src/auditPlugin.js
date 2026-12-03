import AuditLog from './models/AuditLog.js';
import { getContext } from './context.js';

// Strip secrets and convert to plain JSON before storing.
const clean = (d) => {
  if (!d) return null;
  const o = typeof d.toObject === 'function' ? d.toObject() : { ...d };
  delete o.password;
  return JSON.parse(JSON.stringify(o));
};

export async function writeAudit({ module, action, entityId = null, oldValue = null, newValue = null, userId }) {
  const ctx = getContext();
  await AuditLog.create({
    userId: userId !== undefined ? userId : ctx.userId || null,
    action,
    module,
    entityId,
    oldValue,
    newValue,
    ipAddress: ctx.ip,
  });
}

// Reusable plugin: schema.plugin(auditPlugin). Model name must equal the audit module name.
export default function auditPlugin(schema) {
  // create / update via doc.save()
  schema.pre('save', async function () {
    this.$locals.audit = {
      isNew: this.isNew,
      old: this.isNew ? null : clean(await this.constructor.findById(this._id).lean()),
    };
  });
  schema.post('save', async function (doc) {
    const { isNew, old } = doc.$locals.audit || {};
    const module = doc.constructor.modelName;
    await writeAudit({
      module,
      action: isNew ? 'create' : 'update',
      entityId: doc._id,
      oldValue: old,
      newValue: clean(doc),
      // a brand-new signup has no logged-in actor: the new user is the actor
      userId: getContext().userId || (module === 'User' ? doc._id : null),
    });
  });

  // update via findOneAndUpdate (routes must pass { new: true })
  schema.pre('findOneAndUpdate', async function () {
    this._auditOld = clean(await this.model.findOne(this.getQuery()).lean());
  });
  schema.post('findOneAndUpdate', async function (doc) {
    if (!doc) return;
    await writeAudit({
      module: this.model.modelName,
      action: 'update',
      entityId: doc._id,
      oldValue: this._auditOld,
      newValue: clean(doc),
    });
  });

  // delete via findOneAndDelete
  schema.pre('findOneAndDelete', async function () {
    this._auditOld = clean(await this.model.findOne(this.getQuery()).lean());
  });
  schema.post('findOneAndDelete', async function (doc) {
    if (!doc) return;
    await writeAudit({
      module: this.model.modelName,
      action: 'delete',
      entityId: doc._id,
      oldValue: this._auditOld,
      newValue: null,
    });
  });
}
