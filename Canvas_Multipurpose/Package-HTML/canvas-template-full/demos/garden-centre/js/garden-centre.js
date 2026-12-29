(function () {
  'use strict';

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  var GUIDE = {
    1: {
      tag: 'In season now, January',
      note: 'Bare-root hedging and the last of the structure. Sow nothing outdoors until the ground thaws.',
      sub: {
        sow: 'Indoors only, on a warm windowsill.',
        plant: 'Bare-root, while the soil is workable.',
        feed: 'Clear the beds and leave them alone.'
      },
      sow: [
        ['Sweet pea', '2cm deep'], ['Broad bean', '5cm deep'], ['Onion, sets', '3cm deep'],
        ['Lobelia', 'Barely covered'], ['Geranium, seed', 'Surface'], ['Chilli', '1cm deep']
      ],
      plant: [
        ['Bare-root hawthorn', '45cm apart'], ['Hedge beech', '40cm apart'], ['Raspberry canes', '45cm apart'],
        ['Gooseberry', '1.5m apart'], ['Roses, bare-root', '60cm apart'], ['Currant', '1.5m apart']
      ],
      feed: [
        ['Feeding roses', 'After frost'], ['Winter pruning, fruit', 'While dormant'], ['Slugs, under pots', 'Set traps now'],
        ['Greenhouse sowings', 'Move to lights'], ['Feeding shrubs', 'Hold until March'], ['Frost protection', 'Cover with fleece']
      ]
    },
    2: {
      tag: 'In season now, February',
      note: 'The quiet month indoors. Get seed going early and finish the pruning while the wood is still dormant.',
      sub: {
        sow: 'Indoors, heated at 18C.',
        plant: 'Bare-root and container stock.',
        feed: 'Pruning and soil work.'
      },
      sow: [
        ['Tomato', '1cm deep'], ['Sweet pea', '2cm deep'], ['Salvia', 'Surface'], ['Cape marigold', '1cm deep'],
        ['Pelargonium', '1cm deep'], ['Basil', '0.5cm deep']
      ],
      plant: [
        ['Raspberry canes', '45cm apart'], ['Blackcurrant', '1.5m apart'], ['Gooseberry', '1.5m apart'],
        ['Viburnum', '90cm apart'], ['Hawthorn, bare-root', '45cm apart'], ['Apple, bare-root', '4m apart']
      ],
      feed: [
        ['Winter pruning, fruit', 'Before sap rises'], ['Feeding roses', 'Second half of month'], ['Weed beds', 'On frost-free days'],
        ['Feed garlic', 'Light dressing'], ['Check stored bulbs', 'Discard soft ones'], ['Mow, last cut', 'Only if mild']
      ]
    },
    3: {
      tag: 'In season now, March',
      note: 'The soil wakes this month. Everything in the sowing list can go straight outside as the ground warms.',
      sub: {
        sow: 'Outdoors once the soil is workable.',
        plant: 'Perennials and bare-root hedging.',
        feed: 'The first feed of the year.'
      },
      sow: [
        ['Broad bean', '5cm deep'], ['Carrot', '1cm deep'], ['Pea', '3cm deep'], ['Lettuce', 'Barely covered'],
        ['Potato', '12cm deep'], ['Parsnip', '1.5cm deep']
      ],
      plant: [
        ['Hellebore', '40cm apart'], ['Astrantia', '45cm apart'], ['Geranium, hardy', '40cm apart'],
        ['Epimedium', '30cm apart'], ['Magnolia', '3m apart'], ['Roses, bare-root', '60cm apart']
      ],
      feed: [
        ['Feed roses', 'High-nitrogen now'], ['Feed border soil', 'Compost, 5cm layer'], ['Protect lilies', 'Slug pellets'],
        ['Cut back late shrubs', 'Hard prune now'], ['Feed seed trays', 'Weak solution'], ['Mulch, bare soil', '5cm, keep off crowns']
      ]
    },
    4: {
      tag: 'In season now, April',
      note: 'Harden off everything a fortnight, then plant. The weather can still turn cold, so keep fleece to hand.',
      sub: {
        sow: 'Outdoors, in the open.',
        plant: 'Hardy perennials and veg.',
        feed: 'Protect from late frost.'
      },
      sow: [
        ['Carrot', '1cm deep'], ['Pea', '3cm deep'], ['Radish', '1cm deep'], ['Beetroot', '2cm deep'],
        ['Courgette', '2cm deep'], ['French bean', '5cm deep']
      ],
      plant: [
        ['Dahlia tuber', '45cm apart'], ['Delphinium', '45cm apart'], ['Foxglove', '40cm apart'],
        ['Comfrey', '60cm apart'], ['Mint', '40cm apart'], ['Marjoram', '30cm apart']
      ],
      feed: [
        ['Feed dahlias', 'High-nitrogen, fortnightly'], ['Protect young growth', 'Frost fleece on cold nights'], ['Feed roses', 'After first flush'],
        ['Slug control', 'Around new growth'], ['Tie in climbers', 'Before they run'], ['Support sweet pea', 'Twigs, before they flop']
      ]
    },
    5: {
      tag: 'In season now, May',
      note: 'Plant out everything that has been hardened off, and keep the water going for anything just settled.',
      sub: {
        sow: 'Direct, and succession sow.',
        plant: 'The last of the tender stock.',
        feed: 'Water deeply, less often.'
      },
      sow: [
        ['French bean', '5cm deep'], ['Sweetcorn', '5cm deep'], ['Cucumber', '2cm deep'], ['Spinach', '2cm deep'],
        ['Kale', '1cm deep'], ['Pak choi', '1cm deep']
      ],
      plant: [
        ['Cosmos', '30cm apart'], ['Geranium, tender', '30cm apart'], ['Bougainvillea', '60cm apart'],
        ['Pelargonium', '25cm apart'], ['Fuchsia', '45cm apart'], ['Tomato, greenhouse', '45cm apart']
      ],
      feed: [
        ['Feed tomatoes', 'Weekly, high potash'], ['Water new plantings', 'Twice daily in a warm spell'], ['Tie in tomatoes', 'Twice weekly'],
        ['Deadhead spring bulbs', 'Cut spent flowers'], ['Pinch out broad beans', 'Above the top pods'], ['Feed roses', 'After first flush']
      ]
    },
    6: {
      tag: 'In season now, June',
      note: 'Long days and warm soil. Sow for autumn cuttings and keep the watering can full.',
      sub: {
        sow: 'Succession sowing, little and often.',
        plant: 'Container crops and bedding.',
        feed: 'Pinching, feeding and staking.'
      },
      sow: [
        ['French bean', '5cm deep'], ['Lettuce', 'Barely covered'], ['Radish', '1cm deep'], ['Cucumber', '2cm deep'],
        ['Leek', '1cm deep'], ['Chard', '2cm deep']
      ],
      plant: [
        ['Geranium, trailing', '25cm apart'], ['Fuchsia, hardy', '45cm apart'], ['Lobelia, bedding', '20cm apart'],
        ['Tomato, outdoor', '45cm apart'], ['Cucumber, ridge', '40cm apart'], ['Sweetcorn', '40cm apart']
      ],
      feed: [
        ['Feed tomatoes', 'Weekly, high potash'], ['Water, deeply', 'Twice a week in heat'], ['Pinch out basil', 'Above the second node'],
        ['Net brassicas', 'Against cabbage white'], ['Deadhead roses', 'Weekly'], ['Support cucumbers', 'Trellis before weight']
      ]
    },
    7: {
      tag: 'In season now, July',
      note: 'Water early, feed hard, and take cuttings now for cuttings you can pot on free.',
      sub: {
        sow: 'Overwintering crops and autumn veg.',
        plant: 'Autumn bedding and containers.',
        feed: 'Watering, feeding and taking cuttings.'
      },
      sow: [
        ['Pak choi', '1cm deep'], ['Spinach', '2cm deep'], ['Kale', '1cm deep'], ['Lettuce', 'Barely covered'],
        ['Spring onion', '1cm deep'], ['Radish', '1cm deep']
      ],
      plant: [
        ['Cyclamen, autumn', '15cm apart'], ['Viola, autumn', '20cm apart'], ['Heather', '30cm apart'],
        ['Sweet pea, autumn', '25cm apart'], ['Spring bulb, autumn', '10cm deep'], ['Evergreen, small', '40cm apart']
      ],
      feed: [
        ['Take cuttings', 'Fuchsia, geranium, hydrangea'], ['Feed roses', 'After flowering'], ['Water, dawn and dusk', 'Two deep soaks'],
        ['Feed container plants', 'Weekly liquid feed'], ['Order bulbs', 'For autumn planting'], ['Net ponds', 'Against herons']
      ]
    },
    8: {
      tag: 'In season now, August',
      note: 'Sow for the hungry months ahead and bring on the bulbs that need a cold spell before they flower.',
      sub: {
        sow: 'Autumn crops, protected under cover.',
        plant: 'Bulbs and late perennials.',
        feed: 'Feeding autumn crops and lifting.'
      },
      sow: [
        ['Spinach', '2cm deep'], ['Rocket', '1cm deep'], ['Mizuna', '1cm deep'], ['Pak choi', '1cm deep'],
        ['Autumn peas', '3cm deep'], ['Coriander', '1cm deep']
      ],
      plant: [
        ['Spring bulb', '10cm deep'], ['Crocus', '8cm deep'], ['Colchicum', '8cm deep'], ['Anemone, autumn', '6cm deep'],
        ['Cyclamen, autumn', '15cm apart'], ['Hellebore', '40cm apart']
      ],
      feed: [
        ['Feed brassicas', 'Nitrogen, three weeklies'], ['Net brassicas', 'Replace worn mesh'], ['Water autumn crops', 'Never let dry out'],
        ['Order bare-root hedging', 'For November planting'], ['Collect seed', 'Before the birds find it'], ['Trim late-flowering shrubs', 'Only if needed']
      ]
    },
    9: {
      tag: 'In season now, September',
      note: 'The best month for planting anything woody. The soil is warm and the rain usually comes.',
      sub: {
        sow: 'Overwintering salads and herbs.',
        plant: 'Trees, hedges and shrubs, bare-root.',
        feed: 'Feeding perennials and dividing.'
      },
      sow: [
        ['Rocket', '1cm deep'], ['Mizuna', '1cm deep'], ['Spinach', '2cm deep'], ['Coriander', '1cm deep'],
        ['Parsley', '1cm deep'], ['Broad bean', '5cm deep']
      ],
      plant: [
        ['Hawthorn, bare-root', '45cm apart'], ['Hazel, bare-root', '3m apart'], ['Cherry, bare-root', '5m apart'],
        ['Hedge, beech', '40cm apart'], ['Rose, bare-root', '60cm apart'], ['Raspberry canes', '45cm apart']
      ],
      feed: [
        ['Feed borders', 'Compost and leaf mould'], ['Divide perennials', 'Iris, hosta, day lily'], ['Plant bulbs', 'Narcissus, crocus, snowdrop'],
        ['Feed roses', 'Last feed of the year'], ['Stake autumn dahlias', 'Before the stems go over'], ['Sow green manure', 'On empty beds']
      ]
    },
    10: {
      tag: 'In season now, October',
      note: 'Bulbs in, bare-root hedging in, and the last of the leaves to clear before the season slows.',
      sub: {
        sow: 'Nothing outdoors. Plan next year instead.',
        plant: 'Bare-root trees, hedges and roses.',
        feed: 'Clearing, cutting back and mulching.'
      },
      sow: [
        ['Sweet pea, autumn', '3cm deep'], ['Broad bean, autumn', '5cm deep'], ['Lobelia', 'Barely covered'],
        ['Geranium, seed', 'Surface'], ['Cyclamen, seed', 'Surface'], ['Chilli', '1cm deep']
      ],
      plant: [
        ['Rose, bare-root', '60cm apart'], ['Hawthorn, bare-root', '45cm apart'], ['Apple, bare-root', '4m apart'],
        ['Hedge, beech', '40cm apart'], ['Cherry, bare-root', '5m apart'], ['Viburnum', '90cm apart']
      ],
      feed: [
        ['Cut back perennials', 'Leave seed heads standing'], ['Mulch borders', '5cm, keep off crowns'], ['Clear leaves', 'Into the leaf mould bay'],
        ['Plant bulbs', 'Narcissus and crocus'], ['Lift dahlias', 'After the first frost'], ['Feed roses', 'Last feed of the year']
      ]
    },
    11: {
      tag: 'In season now, November',
      note: 'Quiet work: digging, mulching and planting bare-root while the soil is still workable.',
      sub: {
        sow: 'Broad beans in pots, under cover.',
        plant: 'Bare-root hedging and fruit.',
        feed: 'Winter tidying and protection.'
      },
      sow: [
        ['Broad bean', '5cm deep'], ['Sweet pea', '2cm deep'], ['Lettuce', 'Barely covered'], ['Mustard', '1cm deep'],
        ['Rocket', '1cm deep'], ['Pea, autumn', '3cm deep']
      ],
      plant: [
        ['Hedge, beech', '40cm apart'], ['Hawthorn, bare-root', '45cm apart'], ['Blackcurrant', '1.5m apart'],
        ['Gooseberry', '1.5m apart'], ['Raspberry canes', '45cm apart'], ['Rose, bare-root', '60cm apart']
      ],
      feed: [
        ['Dig in compost', 'On empty beds'], ['Mulch roses', 'Around the base'], ['Protect roses', 'Mound soil over the crown'],
        ['Clear leaves', 'Off the paths and drains'], ['Check fleece', 'After every gale'], ['Plan spring bulbs', 'Order for January']
      ]
    },
    12: {
      tag: 'In season now, December',
      note: 'The wreath workshop month, and the last of the bare-root planting before the ground freezes.',
      sub: {
        sow: 'Nothing at all. Enjoy the wreaths.',
        plant: 'Bare-root hedging, while the ground allows.',
        feed: 'Protect and plan.'
      },
      sow: [
        ['Broad bean', '5cm deep'], ['Mustard', '1cm deep'], ['Rocket', '1cm deep'], ['Lettuce', 'Barely covered'],
        ['Cress', 'On cotton wool'], ['Radish', '1cm deep']
      ],
      plant: [
        ['Hedge, bare-root', '40cm apart'], ['Hawthorn, bare-root', '45cm apart'], ['Gooseberry', '1.5m apart'],
        ['Currant', '1.5m apart'], ['Viburnum', '90cm apart'], ['Hazel, bare-root', '3m apart']
      ],
      feed: [
        ['Winterize roses', 'Mound soil over the crown'], ['Feed birds', 'Seed and suet through the cold'], ['Check stored dahlias', 'Dust and move to frost-free'],
        ['Winterize pipes', 'Lag outside taps'], ['Plan the year', 'Seed order book'], ['Make a wreath', 'Saturdays at every centre']
      ]
    }
  };

  var STOCK = {
    tarporley: {
      pollinators: [
        ['Astrantia major', '9cm pot', 'Aisle 2', '£8.50'], ['Echinacea purpurea', '2L pot', 'Aisle 2', '£6.95'],
        ['Verbena bonariensis', '2L pot', 'Aisle 4', '£7.25'], ['Phacelia campanularia', '9cm pot', 'Aisle 4', '£3.40'],
        ['Salvia nemorosa', '2L pot', 'Aisle 2', '£5.80'], ['Hebe salicifolia', '2L pot', 'Aisle 3', '£9.40'],
        ['Clematis, sweet', '2L pot', 'Aisle 6', '£12.50'], ['Achillea filipendulina', '2L pot', 'Aisle 2', '£6.20'],
        ['Sedum spectabile', '2L pot', 'Aisle 4', '£5.95']
      ],
      shade: [
        ['Helleborus orientalis', '2L pot', 'Aisle 5', '£7.50'], ['Epimedium youngianum', '2L pot', 'Aisle 5', '£6.90'],
        ['Geranium macrorrhizum', '2L pot', 'Aisle 5', '£5.40'], ['Fern, soft tree', '3L pot', 'Aisle 5', '£14.00'],
        ['Dichondra, green', '9cm pot', 'Aisle 5', '£3.20'], ['Hydrangea, panicle', '3L pot', 'Aisle 7', '£16.50'],
        ['Vinca major', '9cm pot', 'Aisle 5', '£3.95'], ['Brunnera macrophylla', '2L pot', 'Aisle 5', '£6.10'],
        ['Carex, pendula', '2L pot', 'Aisle 5', '£6.75']
      ],
      veg: [
        ['Tomato, cordon', '9cm pot', 'Aisle 8', '£2.85'], ['Chilli, apache', '9cm pot', 'Aisle 8', '£3.10'],
        ['Sweet potato', '9cm pot', 'Aisle 8', '£3.40'], ['Runner bean', '9cm pot', 'Aisle 8', '£2.95'],
        ['Courgette', '9cm pot', 'Aisle 8', '£2.70'], ['Cucumber, ridge', '9cm pot', 'Aisle 8', '£3.20'],
        ['Kale, curly', '9cm pot', 'Aisle 8', '£2.60'], ['Leek, winter', '9cm pot', 'Aisle 8', '£2.45'],
        ['Strawberry, runners', '9cm pot', 'Aisle 8', '£3.90']
      ],
      pots: [
        ['Nerine, bowdenii', '2L pot', 'Aisle 4', '£8.20'], ['Cyclamen, autumn', '2L pot', 'Aisle 4', '£5.60'],
        ['Chrysanthemum', '2L pot', 'Aisle 4', '£6.80'], ['Skimmia japonica', '3L pot', 'Aisle 3', '£13.50'],
        ['Box, pyramid', '3L pot', 'Aisle 3', '£18.00'], ['Ilex crenata', '3L pot', 'Aisle 3', '£9.80'],
        ['Trachycarpus fortunei', '7L pot', 'Aisle 6', '£32.00'], ['Laurus nobilis', '7L pot', 'Aisle 3', '£21.50'],
        ['Pleione bulbs', '9cm pot', 'Aisle 4', '£4.95']
      ]
    },
    nantwich: {
      pollinators: [
        ['Echinacea purpurea', '2L pot', 'Aisle 2', '£6.95'], ['Astrantia major', '9cm pot', 'Aisle 2', '£8.50'],
        ['Phacelia campanularia', '9cm pot', 'Aisle 4', '£3.40'], ['Salvia nemorosa', '2L pot', 'Aisle 2', '£5.80'],
        ['Verbena bonariensis', '2L pot', 'Aisle 4', '£7.25'], ['Achillea filipendulina', '2L pot', 'Aisle 2', '£6.20'],
        ['Rudbeckia fulgida', '2L pot', 'Aisle 4', '£6.40'], ['Hebe salicifolia', '2L pot', 'Aisle 3', '£9.40'],
        ['Clematis, sweet', '2L pot', 'Aisle 6', '£12.50']
      ],
      shade: [
        ['Helleborus orientalis', '2L pot', 'Aisle 5', '£7.50'], ['Epimedium youngianum', '2L pot', 'Aisle 5', '£6.90'],
        ['Geranium macrorrhizum', '2L pot', 'Aisle 5', '£5.40'], ['Fern, hard', '3L pot', 'Aisle 5', '£11.50'],
        ['Brunnera macrophylla', '2L pot', 'Aisle 5', '£6.10'], ['Vinca major', '9cm pot', 'Aisle 5', '£3.95'],
        ['Hydrangea, panicle', '3L pot', 'Aisle 7', '£16.50'], ['Dichondra, green', '9cm pot', 'Aisle 5', '£3.20'],
        ['Carex, pendula', '2L pot', 'Aisle 5', '£6.75']
      ],
      veg: [
        ['Tomato, bush', '9cm pot', 'Aisle 8', '£2.85'], ['Sweet pepper', '9cm pot', 'Aisle 8', '£3.05'],
        ['Runner bean', '9cm pot', 'Aisle 8', '£2.95'], ['Courgette', '9cm pot', 'Aisle 8', '£2.70'],
        ['Cucumber, ridge', '9cm pot', 'Aisle 8', '£3.20'], ['French bean', '9cm pot', 'Aisle 8', '£2.80'],
        ['Kale, curly', '9cm pot', 'Aisle 8', '£2.60'], ['Beetroot', '9cm pot', 'Aisle 8', '£2.40'],
        ['Strawberry, runners', '9cm pot', 'Aisle 8', '£3.90']
      ],
      pots: [
        ['Nerine, bowdenii', '2L pot', 'Aisle 4', '£8.20'], ['Cyclamen, autumn', '2L pot', 'Aisle 4', '£5.60'],
        ['Skimmia japonica', '3L pot', 'Aisle 3', '£13.50'], ['Box, pyramid', '3L pot', 'Aisle 3', '£18.00'],
        ['Ilex crenata', '3L pot', 'Aisle 3', '£9.80'], ['Chrysanthemum', '2L pot', 'Aisle 4', '£6.80'],
        ['Trachycarpus fortunei', '7L pot', 'Aisle 6', '£32.00'], ['Laurus nobilis', '7L pot', 'Aisle 3', '£21.50'],
        ['Pleione bulbs', '9cm pot', 'Aisle 4', '£4.95']
      ]
    },
    chester: {
      pollinators: [
        ['Phacelia campanularia', '9cm pot', 'Aisle 4', '£3.40'], ['Echinacea purpurea', '2L pot', 'Aisle 2', '£6.95'],
        ['Astrantia major', '9cm pot', 'Aisle 2', '£8.50'], ['Verbena bonariensis', '2L pot', 'Aisle 4', '£7.25'],
        ['Salvia nemorosa', '2L pot', 'Aisle 2', '£5.80'], ['Rudbeckia fulgida', '2L pot', 'Aisle 4', '£6.40'],
        ['Hebe salicifolia', '2L pot', 'Aisle 3', '£9.40'], ['Achillea filipendulina', '2L pot', 'Aisle 2', '£6.20'],
        ['Clematis, sweet', '2L pot', 'Aisle 6', '£12.50']
      ],
      shade: [
        ['Helleborus orientalis', '2L pot', 'Aisle 5', '£7.50'], ['Epimedium youngianum', '2L pot', 'Aisle 5', '£6.90'],
        ['Geranium macrorrhizum', '2L pot', 'Aisle 5', '£5.40'], ['Fern, soft tree', '3L pot', 'Aisle 5', '£14.00'],
        ['Vinca major', '9cm pot', 'Aisle 5', '£3.95'], ['Brunnera macrophylla', '2L pot', 'Aisle 5', '£6.10'],
        ['Hydrangea, panicle', '3L pot', 'Aisle 7', '£16.50'], ['Dichondra, green', '9cm pot', 'Aisle 5', '£3.20'],
        ['Carex, pendula', '2L pot', 'Aisle 5', '£6.75']
      ],
      veg: [
        ['Tomato, cordon', '9cm pot', 'Aisle 8', '£2.85'], ['Chilli, apache', '9cm pot', 'Aisle 8', '£3.10'],
        ['Sweet potato', '9cm pot', 'Aisle 8', '£3.40'], ['Runner bean', '9cm pot', 'Aisle 8', '£2.95'],
        ['Courgette', '9cm pot', 'Aisle 8', '£2.70'], ['Cucumber, ridge', '9cm pot', 'Aisle 8', '£3.20'],
        ['Leek, winter', '9cm pot', 'Aisle 8', '£2.45'], ['Kale, curly', '9cm pot', 'Aisle 8', '£2.60'],
        ['Strawberry, runners', '9cm pot', 'Aisle 8', '£3.90']
      ],
      pots: [
        ['Box, pyramid', '3L pot', 'Aisle 3', '£18.00'], ['Skimmia japonica', '3L pot', 'Aisle 3', '£13.50'],
        ['Nerine, bowdenii', '2L pot', 'Aisle 4', '£8.20'], ['Cyclamen, autumn', '2L pot', 'Aisle 4', '£5.60'],
        ['Ilex crenata', '3L pot', 'Aisle 3', '£9.80'], ['Chrysanthemum', '2L pot', 'Aisle 4', '£6.80'],
        ['Trachycarpus fortunei', '7L pot', 'Aisle 6', '£32.00'], ['Laurus nobilis', '7L pot', 'Aisle 3', '£21.50'],
        ['Pleione bulbs', '9cm pot', 'Aisle 4', '£4.95']
      ]
    },
    conwy: {
      pollinators: [
        ['Hebe salicifolia', '2L pot', 'Aisle 3', '£9.40'], ['Phacelia campanularia', '9cm pot', 'Aisle 4', '£3.40'],
        ['Echinacea purpurea', '2L pot', 'Aisle 2', '£6.95'], ['Astrantia major', '9cm pot', 'Aisle 2', '£8.50'],
        ['Verbena bonariensis', '2L pot', 'Aisle 4', '£7.25'], ['Salvia nemorosa', '2L pot', 'Aisle 2', '£5.80'],
        ['Achillea filipendulina', '2L pot', 'Aisle 2', '£6.20'], ['Clematis, sweet', '2L pot', 'Aisle 6', '£12.50'],
        ['Rudbeckia fulgida', '2L pot', 'Aisle 4', '£6.40']
      ],
      shade: [
        ['Helleborus orientalis', '2L pot', 'Aisle 5', '£7.50'], ['Epimedium youngianum', '2L pot', 'Aisle 5', '£6.90'],
        ['Geranium macrorrhizum', '2L pot', 'Aisle 5', '£5.40'], ['Fern, hard', '3L pot', 'Aisle 5', '£11.50'],
        ['Vinca major', '9cm pot', 'Aisle 5', '£3.95'], ['Hydrangea, panicle', '3L pot', 'Aisle 7', '£16.50'],
        ['Brunnera macrophylla', '2L pot', 'Aisle 5', '£6.10'], ['Dichondra, green', '9cm pot', 'Aisle 5', '£3.20'],
        ['Carex, pendula', '2L pot', 'Aisle 5', '£6.75']
      ],
      veg: [
        ['Runner bean', '9cm pot', 'Aisle 8', '£2.95'], ['Tomato, bush', '9cm pot', 'Aisle 8', '£2.85'],
        ['Sweet pepper', '9cm pot', 'Aisle 8', '£3.05'], ['Courgette', '9cm pot', 'Aisle 8', '£2.70'],
        ['Cucumber, ridge', '9cm pot', 'Aisle 8', '£3.20'], ['French bean', '9cm pot', 'Aisle 8', '£2.80'],
        ['Kale, curly', '9cm pot', 'Aisle 8', '£2.60'], ['Leek, winter', '9cm pot', 'Aisle 8', '£2.45'],
        ['Strawberry, runners', '9cm pot', 'Aisle 8', '£3.90']
      ],
      pots: [
        ['Trachycarpus fortunei', '7L pot', 'Aisle 6', '£32.00'], ['Laurus nobilis', '7L pot', 'Aisle 3', '£21.50'],
        ['Skimmia japonica', '3L pot', 'Aisle 3', '£13.50'], ['Box, pyramid', '3L pot', 'Aisle 3', '£18.00'],
        ['Nerine, bowdenii', '2L pot', 'Aisle 4', '£8.20'], ['Cyclamen, autumn', '2L pot', 'Aisle 4', '£5.60'],
        ['Ilex crenata', '3L pot', 'Aisle 3', '£9.80'], ['Chrysanthemum', '2L pot', 'Aisle 4', '£6.80'],
        ['Pleione bulbs', '9cm pot', 'Aisle 4', '£4.95']
      ]
    }
  };

  var currentMonth = new Date().getMonth() + 1;

  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function setText(node, text) {
    if (node) node.textContent = text;
  }

  function renderGuide(month) {
    var data = GUIDE[month];
    if (!data) return;

    setText(document.getElementById('fb-season-tag'), data.tag);
    setText(document.getElementById('fb-guide-note'), data.note);

    ['sow', 'plant', 'feed'].forEach(function (key) {
      var sub = document.querySelector('[data-sub="' + key + '"]');
      setText(sub, data.sub[key]);

      var list = document.querySelector('[data-list="' + key + '"]');
      if (!list) return;
      list.innerHTML = '';
      data[key].forEach(function (row) {
        var li = el('li', 'fb-ledger-row');
        var name = el('span', 'fb-ledger-name');
        name.textContent = row[0];
        var val = el('span', 'fb-ledger-val');
        val.textContent = row[1];
        li.appendChild(name);
        li.appendChild(val);
        list.appendChild(li);
      });
    });
  }

  function markMonth(month) {
    var buttons = document.querySelectorAll('.fb-month');
    Array.prototype.forEach.call(buttons, function (btn) {
      var on = parseInt(btn.getAttribute('data-month'), 10) === month;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.classList.toggle('is-current', on);
    });
    var panel = document.getElementById('fb-guide-cols');
    if (panel) panel.setAttribute('aria-labelledby', 'fb-m-tab-' + month);
  }

  function selectMonth(month, focus) {
    if (!GUIDE[month]) return;
    currentMonth = month;
    markMonth(month);

    var tag = document.getElementById('fb-season-tag-wrap');
    var cols = document.getElementById('fb-guide-cols');
    [tag, cols].forEach(function (node) {
      if (!node) return;
      node.classList.remove('fb-crossfade');
      void node.offsetWidth;
      node.classList.add('fb-crossfade');
    });

    renderGuide(month);

    if (focus) {
      var btn = document.getElementById('fb-m-tab-' + month);
      if (btn) btn.focus();
    }
  }

  function initMonths() {
    var wrap = document.getElementById('fb-months');
    if (!wrap) return;

    wrap.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.fb-month') : null;
      if (!btn) return;
      var month = parseInt(btn.getAttribute('data-month'), 10);
      selectMonth(month, false);
    });

    wrap.addEventListener('keydown', function (ev) {
      var keys = { ArrowLeft: -1, ArrowRight: 1 };
      if (!(ev.key in keys)) return;
      ev.preventDefault();
      var next = currentMonth + keys[ev.key];
      if (next < 1) next = 12;
      if (next > 12) next = 1;
      selectMonth(next, true);
    });

    selectMonth(currentMonth, false);
  }

  function renderStock(centre, need) {
    var list = document.getElementById('fb-stock');
    var count = document.getElementById('fb-count-num');
    if (!list) return;

    var pool = STOCK[centre] || STOCK.tarporley;
    var rows = need === 'all' ? pool.pollinators.concat(pool.shade, pool.veg, pool.pots) : (pool[need] || []);
    var seen = {};
    var unique = rows.filter(function (r) {
      if (seen[r[0]]) return false;
      seen[r[0]] = true;
      return true;
    });

    list.innerHTML = '';
    unique.slice(0, 6).forEach(function (r) {
      var li = el('li', 'fb-stock-row');
      var name = el('span', 'fb-stock-name');
      name.textContent = r[0];
      var meta = el('span', 'fb-stock-meta');
      meta.textContent = r[1] + ' · ' + r[2];
      var price = el('span', 'fb-stock-price');
      price.textContent = r[3];
      li.appendChild(name);
      li.appendChild(meta);
      li.appendChild(price);
      list.appendChild(li);
    });

    if (count) count.textContent = String(unique.length);
  }

  function initFinder() {
    var centre = document.getElementById('fb-centre');
    var need = document.getElementById('fb-need');
    if (!centre || !need) return;

    centre.addEventListener('change', function () {
      renderStock(centre.value, need.value);
    });
    need.addEventListener('change', function () {
      renderStock(centre.value, need.value);
    });

    renderStock(centre.value, need.value);
  }

  var CAL_SESSIONS = {
    7: 'Wreath making 10am',
    14: 'Pruning masterclass 11am',
    21: 'Kids potting 10am',
    28: 'Wreath making 10am'
  };

  function initCalendar() {
    var grid = document.getElementById('fb-cal-days');
    if (!grid) return;

    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth();
    var first = new Date(year, month, 1).getDay();
    var firstIdx = (first + 6) % 7;
    var days = new Date(year, month + 1, 0).getDate();

    var monthLabel = grid.parentNode.querySelector('.fb-cal-month');
    if (monthLabel) monthLabel.textContent = MONTHS[month] + ' ' + year;

    var fallback = grid.parentNode.querySelector('.fb-cal-fallback');
    if (fallback) fallback.parentNode.removeChild(fallback);

    for (var i = 0; i < firstIdx; i++) {
      var blank = el('div', 'fb-cal-cell fb-cal-cell-blank');
      grid.appendChild(blank);
    }
    for (var d = 1; d <= days; d++) {
      var cell = el('div', 'fb-cal-cell');
      if ((firstIdx + d) % 7 === 0) cell.classList.add('is-sunday');
      var num = el('span', 'fb-cal-num');
      num.textContent = String(d);
      cell.appendChild(num);
      var session = CAL_SESSIONS[d];
      if (session) {
        cell.classList.add('has-session');
        var s = el('span', 'fb-cal-session');
        s.textContent = session;
        cell.appendChild(s);
        if (d === 7) {
          var fig = el('figure', 'fb-cal-photo');
          var img = document.createElement('img');
          img.src = 'demos/garden-centre/images/a9dfec7d00ec3764.webp';
          img.alt = 'Hands binding fresh ivy and hazel into a wreath';
          img.width = 1024;
          img.height = 1024;
          img.loading = 'lazy';
          fig.appendChild(img);
          cell.appendChild(fig);
        }
      }
      grid.appendChild(cell);
    }
  }

  function initLogos() {
    var map = {
      'logo-default': 'fb-svg-default',
      'logo-dark': 'fb-svg-dark',
      'footer': 'fb-svg-footer'
    };
    var imgs = document.querySelectorAll('[data-inline-svg]');
    Array.prototype.forEach.call(imgs, function (img) {
      var tpl = document.getElementById(map[img.getAttribute('data-inline-svg')]);
      if (!tpl || !tpl.content) return;
      var svg = tpl.content.querySelector('svg');
      if (!svg) return;
      var uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        new XMLSerializer().serializeToString(svg)
      );
      img.setAttribute('src', uri);
      img.setAttribute('srcset', uri + ' 1x, ' + uri + ' 2x');
    });
  }

  function init() {
    initLogos();
    initMonths();
    initFinder();
    initCalendar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
