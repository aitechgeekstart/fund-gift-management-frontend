import dayjs from "@/helpers/dayjs";

const giftCampaign = {
  canEdit: function () {
    return this.actionable.includes("update");
  },
  canPublish: function () {
    return this.actionable.includes("publish");
  },
  canRevoke: function () {
    return this.actionable.includes("revoke");
  },
  canDestroy: function () {
    return this.actionable.includes("destroy");
  },
  giftPeriod: function () {
    return `${dayjs(this.gift_valid_from).format("DD MMM YYYY")} ถึง ${dayjs(this.gift_valid_until).format("DD MMM YYYY")}`;
  },
  customerCount: function () {
    if (!this.counts) {
      return 0;
    }
    const eligible = this.counts.eligible || 0;
    const redeemed = this.counts.redeemed || 0;
    const delivered = this.counts.delivered || 0;
    return eligible + redeemed + delivered;
  },
  claimed: function () {
    if (!this.counts) {
      return 0;
    }
    const redeemed = this.counts.redeemed || 0;
    const delivered = this.counts.delivered || 0;
    return redeemed + delivered;
  },
  unclaimed: function () {
    if (!this.counts) {
      return 0;
    }
    const eligible = this.counts.eligible || 0;
    return eligible;
  },
};

export default giftCampaign;
