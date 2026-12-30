(function (PG) {
  'use strict';

  // The things Bunyan puts in Christian's hand, in the order the book gives them.
  // The satchel lists what he carries; a thing taken from him keeps its place,
  // greyed, with the line that says what became of it.
  const ROSTER = [
    {
      id: 'roll',
      name: 'The Roll',
      pickup: 'The roll with the seal is in your hand.',
      quote: 'I have set a mark on thy forehead, and given thee a roll with a seal upon it, which thou shalt look on as thou runnest, and give in at the Celestial Gate. [Eph. 1:13]',
      from: 'The third of the Shining Ones, where the cross stands.'
    },
    // The town's bread, which is not the way's: she cut a heel off a loaf that
    // was warm in her own kitchen and it is stale by the time the mire is done
    // with it. It keeps its name and its greyed place in the satchel, because a
    // loaf from that city is a thing lost, not a thing eaten on the road.
    {
      id: 'bread',
      name: 'The Stale Loaf',
      pickup: 'A heel of the city\'s loaf is in your coat.',
      quote: 'It is written, Man shall not live by bread alone, but by every word that proceedeth out of the mouth of God. [Matt. 4:4]',
      from: 'The goodwife\'s table in the City of Destruction, cut and wrapped in a cloth as he left.'
    },
    {
      id: 'loaf',
      name: 'The Loaf',
      pickup: 'The loaf is in your coat.',
      quote: 'Then I saw in my dream that these good companions, when Christian was gone to the bottom of the hill, gave him a loaf of bread, a bottle of wine, and a cluster of raisins; and then he went on his way.',
      from: 'The companions at the bottom of the hill, before the Valley of Humiliation.'
    },
    {
      id: 'wine',
      name: 'The Bottle of Wine',
      pickup: 'A bottle of wine for the road.',
      quote: 'Then I saw in my dream that these good companions, when Christian was gone to the bottom of the hill, gave him a loaf of bread, a bottle of wine, and a cluster of raisins; and then he went on his way.',
      from: 'The companions at the bottom of the hill, before the Valley of Humiliation.'
    },
    {
      id: 'raisins',
      name: 'The Cluster of Raisins',
      pickup: 'A cluster of raisins in your hand.',
      quote: 'Then I saw in my dream that these good companions, when Christian was gone to the bottom of the hill, gave him a loaf of bread, a bottle of wine, and a cluster of raisins; and then he went on his way.',
      from: 'The companions at the bottom of the hill, before the Valley of Humiliation.'
    },
    {
      id: 'key',
      name: 'The Key called Promise',
      pickup: 'The Key called Promise is in your hand.',
      quote: 'I have a Key in my bosom called Promise, that will, I am persuaded, open any Lock in Doubting Castle.',
      from: 'Found in his own bosom, in the dungeon, on Saturday about midnight.'
    }
  ];

  const items = {
    roster: ROSTER,

    def(id) {
      for (let i = 0; i < ROSTER.length; i++) {
        if (ROSTER[i].id === id) return ROSTER[i];
      }
      return null;
    },

    // The cell an item occupies in the items sheet.
    frame(id) {
      for (let i = 0; i < ROSTER.length; i++) {
        if (ROSTER[i].id === id) return i;
      }
      return -1;
    },

    give(id) {
      const d = this.def(id);
      if (!d || PG.state.items.has(id)) return;
      PG.state.items.add(id);
      // A thing lost and given again is carried again: the grey comes off.
      if (PG.state.lost) delete PG.state.lost[id];
      if (PG.toast) PG.toast.show(d.pickup, this.frame(id));
    },

    take(id, why) {
      if (!PG.state.items.has(id)) return;
      PG.state.items.delete(id);
      if (!PG.state.lost) PG.state.lost = {};
      PG.state.lost[id] = { why: why || '', act: PG.state.act || 1 };
    },

    lost(id) {
      return !!(PG.state.lost && PG.state.lost[id]);
    },

    lostWhy(id) {
      const l = PG.state.lost && PG.state.lost[id];
      return l ? l.why : '';
    },

    // Whatever he carries, and whatever was taken from him, in the book's order.
    entries() {
      return ROSTER.filter((d) => PG.state.items.has(d.id) || this.lost(d.id));
    }
  };

  PG.items = items;
})(window.PG);
