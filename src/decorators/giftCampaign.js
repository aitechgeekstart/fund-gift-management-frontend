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
};

export default giftCampaign;
