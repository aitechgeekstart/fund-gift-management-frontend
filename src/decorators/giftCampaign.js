import i18n from "@/config/i18n";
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
    return i18n.t("info.period_to", {
      from: dayjs(this.gift_valid_from).format("DD MMM YYYY"),
      to: dayjs(this.gift_valid_until).format("DD MMM YYYY"),
    });
  },
};

export default giftCampaign;
